// Buttons are "label|what to shout". Switches and dials are just the thing, with its article.
const L = (s) => s.trim().split("\n");
export const BANK = {
en: { taps: L(`Red wire|Cut the red wire
Blue wire|Cut the blue wire
Green wire|Cut the green wire
Yellow wire|Cut the yellow wire
Guard dog|Feed the guard dog
Smoke bomb|Throw the smoke bomb
Fake mustache|Glue on the mustache
Grappling hook|Fire the grappling hook
Night guard|Tickle the night guard
Banana|Drop the banana
Gold bars|Grab the gold bars
Diamonds|Bag the diamonds
Air vent|Open the air vent
Skeleton key|Use the skeleton key
Walkie-talkie|Shout in the walkie-talkie
Trapdoor|Open the trapdoor
Glass|Cut the glass
Rope|Tie the rope
Fingerprints|Wipe the fingerprints
Painting|Swap the painting
Pizza guy|Pay the pizza guy
Security tape|Eat the security tape
Rubber duck|Squeeze the rubber duck
Fake alarm|Ring the fake alarm
Piggy bank|Smash the piggy bank
Crowbar|Swing the crowbar
Safe|Whisper to the safe
Manager's wig|Steal the manager's wig
Hairpin|Bend the hairpin
Marbles|Spill the marbles
Pigeon|Release the pigeon
Password|Guess the password
Laundry cart|Push the laundry cart
Blueprint|Flip the blueprint
Chewing gum|Stick the chewing gum
Parachute|Pack the parachute`), switches: L(`the lasers
the cameras
the flashlight
the elevator
the fog machine
the vacuum
the radio
the lights
the jammer
the fan
the hologram
the magnet
the disco ball
the sprinklers
the robot
the getaway van`), dials: L(`the drill
the vault lock
the volume
the thermostat
the winch
the scanner
the microwave
the telescope
the generator
the jetpack
the freezer
the stopwatch
the periscope
the antenna
the conveyor belt
the laser cutter`) },
es: { taps: L(`Cable rojo|Corta el cable rojo
Cable azul|Corta el cable azul
Cable verde|Corta el cable verde
Cable amarillo|Corta el cable amarillo
Perro guardián|Dale de comer al perro
Bomba de humo|Avienta la bomba de humo
Bigote falso|Pega el bigote falso
Gancho|Lanza el gancho
Vigilante|Hazle cosquillas al vigilante
Plátano|Tira el plátano
Lingotes|Agarra los lingotes
Diamantes|Guarda los diamantes
Ducto de aire|Abre el ducto de aire
Llave maestra|Usa la llave maestra
Walkie-talkie|Grita en el walkie-talkie
Trampilla|Abre la trampilla
Vidrio|Corta el vidrio
Cuerda|Amarra la cuerda
Huellas|Limpia las huellas
Pintura|Cambia la pintura
Taquero|Págale al taquero
Cinta de seguridad|Cómete la cinta de seguridad
Patito de hule|Aprieta el patito de hule
Alarma falsa|Toca la alarma falsa
Alcancía|Rompe la alcancía
Palanca|Usa la palanca
Caja fuerte|Háblale bonito a la caja fuerte
Peluca del gerente|Roba la peluca del gerente
Pasador|Dobla el pasador
Canicas|Tira las canicas
Paloma|Suelta la paloma
Contraseña|Adivina la contraseña
Carrito de ropa|Empuja el carrito de ropa
Plano|Voltea el plano
Chicle|Pega el chicle
Paracaídas|Empaca el paracaídas`), switches: L(`el láser
las cámaras
la linterna
el elevador
la máquina de humo
la aspiradora
el radio
las luces
la interferencia
el ventilador
el holograma
el imán
la bola disco
los aspersores
el robot
la camioneta`), dials: L(`el taladro
la bóveda
el volumen
el termostato
la grúa
el escáner
el microondas
el telescopio
el generador
el jetpack
el congelador
el cronómetro
el periscopio
la antena
la banda
el soplete`) } };
