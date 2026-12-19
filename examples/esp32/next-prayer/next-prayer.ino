// Next prayer on an ESP32, printed to Serial: a starting point for a personal/home
// azaan clock (commercial hardware products: see https://api.iqamah.net/docs#terms).
// Needs the ArduinoJson library (version 7).
//
// It fetches this month's times once a day and compares each prayer's UTC
// instant ("utc" in the response) with the clock from NTP, so it needs no
// time-zone handling. Not yet tested on hardware; issues and fixes welcome.
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <time.h>

const char* WIFI_SSID = "your-network";
const char* WIFI_PASS = "your-password";
const char* LAT = "41.88";  // 2 decimals is enough
const char* LON = "-87.63";

const char* PRAYERS[] = {"fajr", "dhuhr", "asr", "maghrib", "isha"};
JsonDocument month;
int fetchedDay = -1;

bool fetchMonth(const struct tm& utc) {
  char url[96];
  snprintf(url, sizeof url, "https://api.iqamah.net/v1/times/%s,%s/%04d-%02d.json",
           LAT, LON, utc.tm_year + 1900, utc.tm_mon + 1);
  WiFiClientSecure tls;
  tls.setInsecure();  // for a real device, pin the root certificate instead
  HTTPClient http;
  http.begin(tls, url);
  http.setFollowRedirects(HTTPC_STRICT_FOLLOW_REDIRECTS);
  http.setUserAgent("esp32-azaan-clock/1.0 (you@example.org)");
  int code = http.GET();
  if (code != 200) {
    Serial.printf("HTTP %d for %s\n", code, url);
    http.end();
    return false;
  }
  // Keep only what the clock needs: each day's date, local times and UTC instants.
  JsonDocument filter;
  filter["days"][0]["date"] = true;
  filter["days"][0]["utc"] = true;
  for (const char* p : PRAYERS) filter["days"][0][p] = true;
  DeserializationError err = deserializeJson(month, http.getStream(), DeserializationOption::Filter(filter));
  http.end();
  if (err) {
    Serial.printf("JSON: %s\n", err.c_str());
    return false;
  }
  return true;
}

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(250);
  configTime(0, 0, "pool.ntp.org");  // the clock runs in UTC
  while (time(nullptr) < 1700000000) delay(250);
}

void loop() {
  time_t now = time(nullptr);
  struct tm utc;
  gmtime_r(&now, &utc);
  if (utc.tm_mday != fetchedDay && fetchMonth(utc)) fetchedDay = utc.tm_mday;

  char nowIso[24];
  strftime(nowIso, sizeof nowIso, "%Y-%m-%dT%H:%M:%SZ", &utc);
  // ISO instants in UTC compare correctly as strings.
  for (JsonObject day : month["days"].as<JsonArray>()) {
    for (const char* p : PRAYERS) {
      const char* at = day["utc"][p];
      if (at && strcmp(at, nowIso) > 0) {
        Serial.printf("Next: %s at %s local (%s)\n", p, day[p].as<const char*>(), day["date"].as<const char*>());
        delay(60000);
        return;
      }
    }
  }
  Serial.println("No prayer left this month; refetching.");
  fetchedDay = -1;  // near the month's end, fetch again (the next month once UTC rolls over)
  delay(60000);
}
