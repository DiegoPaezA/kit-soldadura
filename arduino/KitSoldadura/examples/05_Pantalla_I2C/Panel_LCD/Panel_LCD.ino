/*
  Panel LCD: valor y barra del potenciometro, y estado de los DIP.
*/
#include <LiquidCrystal_I2C.h>

const byte DIRECCION = 0x27;
const byte POT = A6;
const byte DIP1 = 8;
const byte DIP2 = 12;
LiquidCrystal_I2C lcd(DIRECCION, 16, 2);

void setup() {
  pinMode(DIP1, INPUT);
  pinMode(DIP2, INPUT);
  lcd.init();
  lcd.backlight();
}

void loop() {
  int lectura = analogRead(POT);
  int porcentaje = map(lectura, 0, 1023, 0, 100);
  byte bloques = map(lectura, 0, 1023, 0, 16);

  char texto[17];
  snprintf(texto, sizeof(texto), "%3d%% D1:%-3s D2:%s", porcentaje,
           digitalRead(DIP1) == LOW ? "ON" : "OFF",
           digitalRead(DIP2) == LOW ? "1" : "0");
  lcd.setCursor(0, 0);
  lcd.print(texto);

  lcd.setCursor(0, 1);
  for (byte i = 0; i < 16; i++) lcd.write(i < bloques ? 0xFF : ' ');
  delay(100);
}
