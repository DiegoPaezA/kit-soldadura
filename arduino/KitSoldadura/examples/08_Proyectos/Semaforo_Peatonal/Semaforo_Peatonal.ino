/*
  Proyecto: semaforo con boton peatonal.
  LED1 rojo, LED2 amarillo, LED3 verde (carros).
  LED4 pare, LED5 siga (peatones). SW4 solicita el paso.
  Usa estados y millis(): el boton responde en todo momento.
*/
enum Estado { VERDE, AMARILLO, ROJO, PEATON_TERMINA };

const byte ROJO_C = 4, AMARILLO_C = 5, VERDE_C = 6;
const byte PARE_P = 13, SIGA_P = A0;
const byte SW4 = 7;

const unsigned long VERDE_MINIMO = 5000;
const unsigned long T_AMARILLO = 2000;
const unsigned long T_ROJO = 5000;
const unsigned long T_TERMINA = 2000;

Estado estado = VERDE;
unsigned long inicio = 0;
bool solicitud = false;

void luces(bool r, bool a, bool v, bool pare, bool siga) {
  digitalWrite(ROJO_C, r);
  digitalWrite(AMARILLO_C, a);
  digitalWrite(VERDE_C, v);
  digitalWrite(PARE_P, pare);
  digitalWrite(SIGA_P, siga);
}

void cambiar(Estado nuevo) {
  estado = nuevo;
  inicio = millis();
}

void setup() {
  const byte salidas[] = {ROJO_C, AMARILLO_C, VERDE_C, PARE_P, SIGA_P};
  for (byte i = 0; i < 5; i++) pinMode(salidas[i], OUTPUT);
  pinMode(SW4, INPUT);
}

void loop() {
  if (digitalRead(SW4) == LOW) solicitud = true;
  unsigned long t = millis() - inicio;

  switch (estado) {
    case VERDE:
      luces(0, 0, 1, 1, 0);
      if (solicitud && t > VERDE_MINIMO) cambiar(AMARILLO);
      break;
    case AMARILLO:
      luces(0, 1, 0, 1, 0);
      if (t > T_AMARILLO) cambiar(ROJO);
      break;
    case ROJO:
      luces(1, 0, 0, 0, 1);
      solicitud = false;
      if (t > T_ROJO) cambiar(PEATON_TERMINA);
      break;
    case PEATON_TERMINA:                       // el "siga" parpadea
      luces(1, 0, 0, 0, (t / 250) % 2);
      if (t > T_TERMINA) cambiar(VERDE);
      break;
  }
}
