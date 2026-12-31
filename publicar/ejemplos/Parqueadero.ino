/*
  Proyecto: parqueadero con barrera.
  HC-SR04 en J8 y J9, servo en J10, SW4 cierra manualmente.
  Retira JP2 y JP3. Alimenta el servo por J1.
*/
#include <Servo.h>

const byte TRIG = A2, ECO = A3, SW4 = 7;
const byte LED_LIBRE = 6, LED_OCUPADO = 4;
const float DETECTA = 15.0;                 // cm
const unsigned long ABIERTA = 3000;         // tiempo sin carro antes de cerrar

Servo barrera;
bool abierta = false;
unsigned long ultimaVez = 0;

float medirCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(4);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECO, HIGH, 25000UL);
  return us == 0 ? 999.0 : us * 0.0343 / 2;
}

void mover(bool abrir) {
  abierta = abrir;
  barrera.write(abrir ? 90 : 0);
  digitalWrite(LED_LIBRE, abrir);
  digitalWrite(LED_OCUPADO, !abrir);
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECO, INPUT);
  pinMode(SW4, INPUT);
  pinMode(LED_LIBRE, OUTPUT);
  pinMode(LED_OCUPADO, OUTPUT);
  barrera.attach(9);
  mover(false);
}

void loop() {
  float cm = medirCm();
  bool hayCarro = cm < DETECTA;
  if (hayCarro) ultimaVez = millis();

  if (hayCarro && !abierta) {
    Serial.print(F("Carro a "));
    Serial.print(cm, 1);
    Serial.println(F(" cm: abre"));
    mover(true);
  }
  bool vencida = millis() - ultimaVez > ABIERTA;
  bool manual = digitalRead(SW4) == LOW;
  if (abierta && !hayCarro && (vencida || manual)) {   // nunca cierra sobre un carro
    Serial.println(F("Cierra"));
    mover(false);
  }
  delay(80);
}
