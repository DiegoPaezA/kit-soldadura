/*
  Autodiagnostico de la placa
  Es la primera prueba despues de soldar: revisa los LED, las entradas,
  el potenciometro y el bus I2C, y muestra el resultado por USB.
  Monitor serie: 9600 baudios. No conectes modulos todavia.
*/
#include <Wire.h>

const byte LEDS[] = {4, 5, 6, 13, A0};            // LED1 a LED5
const byte ENTRADAS[] = {2, 3, 7, 8, 12};
const char *NOMBRES[] = {"SW1", "SW3", "SW4", "DIP1", "DIP2"};
const byte POT = A6;

bool cambio[5];          // true si la entrada ya cambio alguna vez
bool estadoInicial[5];
int potMin = 1023;
int potMax = 0;
bool informeListo = false;

void probarLeds() {
  Serial.println(F("1) LED: deben encender en orden, del 1 al 5"));
  for (byte i = 0; i < 5; i++) {
    Serial.print(F("   LED"));
    Serial.println(i + 1);
    digitalWrite(LEDS[i], HIGH);
    delay(600);
    digitalWrite(LEDS[i], LOW);
  }
}

void buscarI2C() {
  Serial.println(F("2) Bus I2C (J3 y J5)"));
  Wire.begin();
  Wire.setWireTimeout(3000, true);   // evita que el programa se bloquee
  byte encontrados = 0;
  for (byte dir = 8; dir < 120; dir++) {
    Wire.beginTransmission(dir);
    if (Wire.endTransmission() == 0) {
      Serial.print(F("   Modulo en 0x"));
      Serial.println(dir, HEX);
      encontrados++;
    }
  }
  if (encontrados == 0) Serial.println(F("   Sin modulos (normal si no hay nada conectado)"));
}

void setup() {
  Serial.begin(9600);
  for (byte i = 0; i < 5; i++) {
    pinMode(LEDS[i], OUTPUT);
    pinMode(ENTRADAS[i], INPUT);     // la placa ya tiene resistencias pull-up
  }
  Serial.println(F("=== Autodiagnostico Kit de Soldadura V1 ==="));
  probarLeds();
  buscarI2C();
  Serial.println(F("3) Pulsa SW1, SW3 y SW4, mueve los dos DIP y gira el potenciometro"));
  for (byte i = 0; i < 5; i++) estadoInicial[i] = digitalRead(ENTRADAS[i]);
}

void loop() {
  byte listas = 0;
  for (byte i = 0; i < 5; i++) {
    bool lectura = digitalRead(ENTRADAS[i]);
    digitalWrite(LEDS[i], lectura == LOW);        // cada entrada muestra su estado en un LED
    if (lectura != estadoInicial[i] && !cambio[i]) {
      cambio[i] = true;
      Serial.print(F("   OK "));
      Serial.println(NOMBRES[i]);
    }
    if (cambio[i]) listas++;
  }

  int pot = analogRead(POT);
  potMin = min(potMin, pot);
  potMax = max(potMax, pot);
  bool potOk = potMin < 50 && potMax > 970;

  if (listas == 5 && potOk && !informeListo) {
    informeListo = true;
    Serial.println(F("   OK potenciometro"));
    Serial.println(F("=== PLACA LISTA: todas las entradas responden ==="));
  }
  delay(20);
}
