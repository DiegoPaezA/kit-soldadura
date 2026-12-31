/*
  Dos servos con botones: SW1 abre y SW3 cierra una pinza.
  J10 (D9) y J11 (D10) se mueven en sentidos opuestos.
*/
#include <Servo.h>

const byte SW1 = 2;
const byte SW3 = 3;
Servo izquierdo;
Servo derecho;
int apertura = 90;

void setup() {
  pinMode(SW1, INPUT);
  pinMode(SW3, INPUT);
  izquierdo.attach(9);
  derecho.attach(10);
}

void loop() {
  if (digitalRead(SW1) == LOW) apertura++;
  if (digitalRead(SW3) == LOW) apertura--;
  apertura = constrain(apertura, 10, 170);

  izquierdo.write(apertura);
  derecho.write(180 - apertura);       // movimiento en espejo
  delay(15);
}
