/*
  Proyecto: estacion ambiental.
  DHT11 en J9, LCD en J3 y registro en microSD (J14) cada 10 s.
  Retira JP3. DIP 2 en OFF. Sin motor en J2 ni servo en J11.
  Si no hay tarjeta, la estacion sigue funcionando sin grabar.
*/
#include <SPI.h>
#include <SD.h>
#include <DHT.h>
#include <LiquidCrystal_I2C.h>

const byte CS_SD = 10;
const unsigned long CADA_LECTURA = 2000;
const byte LECTURAS_POR_REGISTRO = 5;

DHT dht(A3, DHT11);
LiquidCrystal_I2C lcd(0x27, 16, 2);
bool hayTarjeta = false;
unsigned long ultima = 0;
byte contador = 0;

void guardar(float t, float h) {
  File f = SD.open("clima.csv", FILE_WRITE);
  if (!f) {
    hayTarjeta = false;
    return;
  }
  f.print(millis() / 1000);
  f.print(',');
  f.print(t, 1);
  f.print(',');
  f.println(h, 0);
  f.close();
}

void setup() {
  dht.begin();
  lcd.init();
  lcd.backlight();
  lcd.print(F("Iniciando..."));
  hayTarjeta = SD.begin(CS_SD);
}

void loop() {
  if (millis() - ultima < CADA_LECTURA) return;
  ultima = millis();

  float h = dht.readHumidity();
  float t = dht.readTemperature();
  lcd.clear();
  if (isnan(h) || isnan(t)) {
    lcd.print(F("Revisa el DHT11"));
    return;
  }

  lcd.print(F("Temp: "));
  lcd.print(t, 1);
  lcd.write(0xDF);                    // simbolo de grado
  lcd.print('C');
  lcd.setCursor(0, 1);
  lcd.print(F("Hum: "));
  lcd.print(h, 0);
  lcd.print(hayTarjeta ? F("%  SD ok") : F("%  sin SD"));

  if (hayTarjeta && ++contador >= LECTURAS_POR_REGISTRO) {
    contador = 0;
    guardar(t, h);
  }
}
