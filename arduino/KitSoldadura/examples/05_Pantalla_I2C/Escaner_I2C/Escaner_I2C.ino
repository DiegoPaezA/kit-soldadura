/*
  Escaner I2C: muestra la direccion de los modulos en J3 y J5.
  Los LCD con adaptador suelen responder en 0x27 o 0x3F.
*/
#include <Wire.h>

void setup() {
  Serial.begin(9600);
  Wire.begin();
  Wire.setWireTimeout(3000, true);     // no se bloquea si el bus falla
}

void loop() {
  byte encontrados = 0;
  Serial.println(F("Buscando..."));
  for (byte dir = 8; dir < 120; dir++) {
    Wire.beginTransmission(dir);
    if (Wire.endTransmission() == 0) {
      Serial.print(F("Modulo en 0x"));
      if (dir < 16) Serial.print('0');
      Serial.println(dir, HEX);
      encontrados++;
    }
  }
  if (encontrados == 0) Serial.println(F("Ninguno: revisa 5V, G, SDA y SCL"));
  Serial.println();
  delay(3000);
}
