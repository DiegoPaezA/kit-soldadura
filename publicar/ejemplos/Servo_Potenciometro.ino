/*
  El servo de J10 copia la posicion del potenciometro R11.
*/
#include <Servo.h>

const byte PIN_SERVO = 9;
const byte POT = A6;
Servo servo;
int anguloActual = -10;

void setup() {
  servo.attach(PIN_SERVO);
}

void loop() {
  int angulo = map(analogRead(POT), 0, 1023, 0, 180);
  if (abs(angulo - anguloActual) >= 2) {     // ignora el ruido de un grado
    servo.write(angulo);
    anguloActual = angulo;
  }
  delay(20);
}
