/*
  Hola, LCD: texto fijo y segundos transcurridos.
  Biblioteca: "LiquidCrystal I2C" de Frank de Brabander.
*/
#include <LiquidCrystal_I2C.h>

const byte DIRECCION = 0x27;             // usa el valor que mostro Escaner_I2C
LiquidCrystal_I2C lcd(DIRECCION, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);                   // columna 0, fila 0
  lcd.print(F("Kit Soldadura V1"));
}

void loop() {
  lcd.setCursor(0, 1);
  lcd.print(F("Tiempo: "));
  lcd.print(millis() / 1000);
  lcd.print(F(" s  "));                  // los espacios borran restos
  delay(200);
}
