/*
  Bluetooth HC-05 o HC-06 en J13: controla los LED desde el celular.
  Mismos comandos que el ejemplo por USB: 1 a 5 y 0.
  No presiones SW1 ni SW3: comparten D2 y D3 con el modulo.
*/
#include <SoftwareSerial.h>

SoftwareSerial bluetooth(2, 3);              // RX, TX
const byte LEDS[] = {4, 5, 6, 13, A0};

void setup() {
  Serial.begin(9600);
  bluetooth.begin(9600);                     // velocidad habitual en modo de datos
  for (byte i = 0; i < 5; i++) pinMode(LEDS[i], OUTPUT);
  Serial.println(F("Esperando comandos por Bluetooth"));
}

void loop() {
  if (!bluetooth.available()) return;
  char c = bluetooth.read();
  Serial.print(F("Recibido: "));
  Serial.println(c);

  if (c >= '1' && c <= '5') {
    byte led = LEDS[c - '1'];
    digitalWrite(led, !digitalRead(led));
    bluetooth.print(F("LED"));
    bluetooth.print(c);
    bluetooth.println(digitalRead(led) ? F(" encendido") : F(" apagado"));
  } else if (c == '0') {
    for (byte i = 0; i < 5; i++) digitalWrite(LEDS[i], LOW);
    bluetooth.println(F("Todo apagado"));
  }
}
