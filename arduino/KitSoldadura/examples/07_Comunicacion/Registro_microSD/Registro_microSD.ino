/*
  Registro en microSD (J14): guarda el potenciometro cada segundo.
  Antes de usar: DIP 2 en OFF, sin motor en J2 y sin servo en J11.
  SW4 pausa o reanuda. Retira la tarjeta solo en pausa.
*/
#include <SPI.h>
#include <SD.h>

const byte CS_SD = 10;
const byte POT = A6;
const byte SW4 = 7;
const byte LED1 = 4;
const char ARCHIVO[] = "datos.csv";      // nombre de maximo 8 caracteres + 3

bool grabando = true;
bool anterior = HIGH;
unsigned long ultimoRegistro = 0;

void detenerConError() {
  Serial.println(F("No hay tarjeta: revisa formato FAT32, cables y DIP 2 en OFF"));
  while (true) {
    digitalWrite(LED1, !digitalRead(LED1));
    delay(150);
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(LED1, OUTPUT);
  pinMode(SW4, INPUT);
  if (!SD.begin(CS_SD)) detenerConError();

  if (!SD.exists(ARCHIVO)) {
    File f = SD.open(ARCHIVO, FILE_WRITE);
    if (f) {
      f.println(F("segundos,lectura"));
      f.close();
    }
  }
  Serial.println(F("Grabando en datos.csv"));
}

void loop() {
  bool boton = digitalRead(SW4);
  if (boton == LOW && anterior == HIGH) {
    grabando = !grabando;
    Serial.println(grabando ? F("Grabando") : F("En pausa"));
    delay(30);
  }
  anterior = boton;

  if (grabando && millis() - ultimoRegistro >= 1000) {
    ultimoRegistro = millis();
    File f = SD.open(ARCHIVO, FILE_WRITE);     // agrega al final
    if (f) {
      f.print(millis() / 1000);
      f.print(',');
      f.println(analogRead(POT));
      f.close();                               // cerrar guarda los datos
      digitalWrite(LED1, HIGH);
      delay(40);
      digitalWrite(LED1, LOW);
    } else {
      Serial.println(F("No se pudo escribir"));
    }
  }
}
