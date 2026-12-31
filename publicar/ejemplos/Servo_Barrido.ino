/*
  Barrido: el servo de J10 (D9) va de 0 a 180 grados y regresa.
  El servo se alimenta de la fuente externa en J1 (5 V maximo).
*/
#include <Servo.h>

const byte PIN_SERVO = 9;
Servo servo;

void setup() {
  servo.attach(PIN_SERVO);
}

void loop() {
  for (int angulo = 0; angulo <= 180; angulo += 2) {
    servo.write(angulo);
    delay(20);
  }
  for (int angulo = 180; angulo >= 0; angulo -= 2) {
    servo.write(angulo);
    delay(20);
  }
}
