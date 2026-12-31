// Pines de la placa Kit de Soldadura V1 (Arduino Nano).
// Los ejemplos declaran sus propios pines para que se lean completos;
// este archivo sirve para tus proyectos: #include <KitSoldadura.h>
#ifndef KIT_SOLDADURA_H
#define KIT_SOLDADURA_H

#include <Arduino.h>

namespace Kit {
// Salidas: HIGH enciende. LED1 necesita el puente JP1.
const uint8_t LED1 = 4;
const uint8_t LED2 = 5;   // PWM
const uint8_t LED3 = 6;   // PWM
const uint8_t LED4 = 13;
const uint8_t LED5 = A0;

// Entradas: LOW cuando estan pulsadas o en ON.
const uint8_t SW1 = 2;
const uint8_t SW3 = 3;
const uint8_t SW4 = 7;
const uint8_t DIP1 = 8;
const uint8_t DIP2 = 12;

// Entradas analogicas. A6 y A7 solo admiten analogRead().
const uint8_t POT = A6;
const uint8_t SENSOR1 = A2;   // J8
const uint8_t SENSOR2 = A3;   // J9
const uint8_t SENSOR3 = A7;   // J12

// Actuadores
const uint8_t SERVO1 = 9;     // J10
const uint8_t SERVO2 = 10;    // J11
const uint8_t MOTOR = 11;     // J2, PWM
const uint8_t RELE = A1;      // J4

// Comunicacion
const uint8_t BT_RX = 2;      // recibe del TXD del modulo
const uint8_t BT_TX = 3;      // va al RXD del modulo por el divisor
const uint8_t SD_CS = 10;
}

#endif
