/*
  Conmutar con antirrebote: cada pulsacion de SW1 cambia LED2.
  Un boton rebota unos milisegundos; se acepta el cambio solo
  cuando la lectura lleva estable 30 ms.
*/
const byte SW1 = 2;
const byte LED2 = 5;
const unsigned long ESPERA = 30;

bool estable = HIGH;          // ultimo estado aceptado
bool anterior = HIGH;         // ultima lectura
unsigned long ultimoCambio = 0;
bool ledEncendido = false;

void setup() {
  pinMode(SW1, INPUT);
  pinMode(LED2, OUTPUT);
}

void loop() {
  bool lectura = digitalRead(SW1);

  if (lectura != anterior) {          // hubo un cambio o un rebote
    ultimoCambio = millis();
    anterior = lectura;
  }

  if (millis() - ultimoCambio > ESPERA && lectura != estable) {
    estable = lectura;
    if (estable == LOW) {             // solo al presionar, no al soltar
      ledEncendido = !ledEncendido;
      digitalWrite(LED2, ledEncendido);
    }
  }
}
