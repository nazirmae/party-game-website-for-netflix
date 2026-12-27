// The question bank. "? español|english" opens a question; each line after it is "points español|english : other words that count".
// Points are our own guesses of what a hundred people would say, nobody was surveyed. Both labels always count as answers.
const TEXT = `
? Algo que tu mamá te dice antes de salir|Something your mom says before you leave the house
34 Ponte un suéter|Put on a sweater : sueter, abrigo, chaqueta, chamarra, abrigate, jacket, coat, sweater, frio, cold
22 Ten cuidado|Be careful : cuidate, cuidado, careful, take care, safe
15 ¿A qué hora vuelves?|What time are you back? : hora, regresas, vuelves, temprano, time, back, late, early, tarde
11 ¿Con quién vas?|Who are you going with? : quien, amigos, who, friends
9 Avísame cuando llegues|Text me when you get there : avisa, avisame, llama, llamame, mensaje, text, call, llegues
5 Dios te bendiga|God bless you : bendiga, bendicion, dios, bless, god, blessing
? Algo que siempre hay en la bolsa de una abuela|Something always in a grandma's purse
31 Dulces|Candy : caramelo, menta, mint, sweet, chicle, gum, candy
22 Pañuelos|Tissues : servilleta, kleenex, papel, napkin, tissue, klinex
16 Medicinas|Medicine : pastilla, pill, aspirina, vaporub, vick, medicamento, medicine, remedio
12 Un rosario|A rosary : estampita, santo, virgen, cruz, biblia, rosary, saint, cross, bible
9 Monedas|Coins : dinero, money, coin, cash, cartera, wallet, monedero, plata
6 Fotos de los nietos|Photos of the grandkids : foto, nieto, picture, photo, grandchildren
? Algo que nunca falta en una fiesta latina|Something you always find at a Latino party
30 Música|Music : musica, dj, bocina, salsa, regueton, cumbia, speaker, banda, music, baile, bailar, dance, dancing
25 Comida|Food : tamales, tacos, arroz, carne, comer, food, rice, meat, comida
16 Alcohol|Alcohol : cerveza, tequila, ron, beer, rum, trago, bebida, drink, cervezas, licor, liquor
11 Un tío borracho|A drunk uncle : borracho, tio, uncle, drunk
8 Sillas de plástico|Plastic chairs : silla, chair
6 Niños corriendo|Kids running around : nino, primo, kid, cousin, children
4 Piñata|Piñata : pinata, pastel, cake
? Algo que se guarda en una lata de galletas|Something kept in a cookie tin
41 Hilos y agujas|Needles and thread : hilo, aguja, costura, coser, sewing, thread, needle, boton, button
19 Dinero|Money : ahorro, moneda, coin, cash, saving, plata, billete
14 Galletas|Cookies : galleta, cookie
9 Fotos viejas|Old photos : foto, recuerdo, photo, picture, memory
7 Cartas|Letters : carta, papel, documento, letter, paper, document
6 Medicinas|Medicine : pastilla, pill, medicina
? Un remedio de la abuela para todo|Grandma's cure for everything
44 Vaporub|Vicks VapoRub : vaporub, vick, vic, vivaporu, vicks, vapor
23 Un té|Tea : te, tecito, manzanilla, tea, chamomile, hierba, herb
12 Limón con miel|Lemon and honey : limon, miel, honey, lemon, lime
8 Caldo de pollo|Chicken soup : caldo, sopa, soup, broth
6 Rezar|Praying : rezar, oracion, pray, prayer, orar, fe
4 Un masaje|A massage : sobada, sobar, massage, rub, alcohol
? Una excusa para llegar tarde|An excuse for being late
38 El tráfico|Traffic : trafico, traffic, trancon, tapon, embotellamiento
20 Me quedé dormido|I overslept : dormido, dormida, dormi, sleep, overslept, alarma, alarm, despertador
14 Se descompuso el coche|The car broke down : coche, carro, auto, car, llanta, tire, gasolina, gas
10 El bus no pasó|The bus didn't come : bus, camion, autobus, metro, transporte, train, uber, taxi, guagua
7 Los niños|The kids : nino, hijo, kid, children
6 No encontraba las llaves|I couldn't find my keys : llave, key
? Algo que haces cuando se va la luz|Something you do when the power goes out
33 Prender velas|Light candles : vela, candle
21 Buscar una linterna|Look for a flashlight : linterna, lampara, flashlight, foco, light, lantern
15 Ver si los vecinos tienen luz|Check if the neighbors have power : vecino, neighbor, ventana, window
12 Usar el celular|Use the phone : celular, telefono, phone, datos
9 Dormir|Sleep : dormir, sleep, cama, bed
5 Contar historias|Tell stories : historia, cuento, story, hablar, talk, platicar
4 Quejarse|Complain : gritar, quejar, complain, scream, yell
? Algo que hace tu papá en el sillón|Something your dad does on the couch
36 Dormirse|Fall asleep : dormir, siesta, roncar, sleep, nap, snore, duerme
27 Ver la tele|Watch TV : tele, tv, television, futbol, soccer, novela, partido, game, noticias, news
14 Comer|Eat : comer, eat, snack, come, botana, food
10 Tomar cerveza|Drink beer : cerveza, beer, tomar, beber, drink
7 Esconder el control|Hide the remote : control, remote, remoto
5 Usar el celular|Use the phone : celular, phone, telefono, facebook
? Algo que la gente revisa cuando nadie la ve|Something people check when nobody's looking
35 El celular de su pareja|Their partner's phone : celular, telefono, phone, mensaje, message, pareja
20 El perfil de su ex|Their ex's profile : ex, instagram, facebook, perfil, profile, redes, social
15 El refrigerador|The fridge : refri, refrigerador, nevera, fridge, refrigerator, comida, food
12 Cómo se ven en el espejo|How they look in the mirror : espejo, mirror, reflejo, cara, face, pelo, hair
10 Su cuenta de banco|Their bank account : banco, cuenta, dinero, bank, money, account, saldo
5 Si huelen mal|If they smell bad : oler, huele, axila, armpit, smell, aliento, breath
? Una comida que se pone mejor al día siguiente|A food that's better the next day
29 Pizza|Pizza : pizza
23 Pozole o sancocho|Pozole or sancocho : pozole, sancocho, sopa, soup, caldo, stew, guiso, menudo
17 Frijoles|Beans : frijol, bean, habichuela, caraota
13 Lasaña|Lasagna : lasana, pasta, spaghetti, espagueti, lasagna
9 Tamales|Tamales : tamal, tamale
7 Arroz|Rice : arroz, rice
? Algo que los latinos hacen cuando aterriza el avión|Something Latinos do when the plane lands
48 Aplaudir|Clap : aplaudir, aplauso, clap, applaud
19 Pararse de inmediato|Stand up right away : parar, levantar, stand, up, pie
12 Persignarse|Make the sign of the cross : persignar, rezar, dios, pray, cross, god, santiguar
11 Llamar a la familia|Call the family : llamar, llamada, avisar, call, phone, celular, telefono, text
6 Sacar las maletas|Grab their bags : maleta, bag, luggage, suitcase
? Algo que se le pierde a todo el mundo|Something everybody loses
36 Las llaves|Keys : llave, key
22 El celular|Phone : celular, telefono, phone
14 El control remoto|The remote : control, remote
11 Un calcetín|A sock : calcetin, media, sock
9 La paciencia|Patience : paciencia, patience, cabeza, mind
5 Los lentes|Glasses : lente, gafa, glasses, anteojo
? Algo que llevas a la playa|Something you take to the beach
27 Toalla|Towel : toalla, towel
24 Bloqueador|Sunscreen : bloqueador, protector, sunscreen, crema, bronceador, sunblock
17 Comida|Food : comida, sandwich, food, snack, fruta, pollo
13 Hielera con bebidas|Cooler with drinks : hielera, cerveza, bebida, agua, cooler, drink, beer, water, hielo, nevera
9 Traje de baño|Swimsuit : traje, bikini, banador, swimsuit, short
6 Sombrilla|Umbrella : sombrilla, umbrella, sombrero, hat, silla, chair
? Algo que dice alguien que ya se va pero no se va|Something people say when leaving but never leave
37 “Bueno, ya me voy”|“Well, I'm leaving” : voy, leaving, go, going, vamos, irme
20 “Una última y ya”|“One last one” : ultima, last, one more, otra
16 “Ahora sí”|“For real this time” : ahora, real, now
13 “Mañana hay que trabajar”|“We work tomorrow” : manana, trabajar, trabajo, tomorrow, work, temprano, early
9 “Ah, no te conté...”|“Oh, I didn't tell you...” : conte, contar, tell, chisme, gossip
? Un lugar donde está prohibido hablar fuerte|A place where you can't talk loudly
35 La biblioteca|The library : biblioteca, library
24 La iglesia|Church : iglesia, misa, church, mass
18 El cine|The movies : cine, movie, pelicula, theater, teatro
12 El hospital|The hospital : hospital, clinica, doctor
8 Un funeral|A funeral : funeral, velorio, panteon, cementerio, cemetery, wake
3 El salón de clases|The classroom : salon, clase, escuela, class, school, examen, exam
? Una razón para terminar con alguien|A reason to break up with someone
40 Infidelidad|Cheating : infiel, engano, cuernos, cheat, infidelity, enganar, traicion
19 Celos|Jealousy : celo, celoso, jealous, toxico, toxic, control
14 Mentiras|Lies : mentira, mentir, lie, mentiroso, liar
11 Su familia|Their family : familia, suegra, family, mother law, mama
9 No tiene trabajo|No job : trabajo, dinero, flojo, job, work, money, lazy, tacano, cheap
5 Mal olor|Bad smell : olor, huele, smell, higiene, hygiene, aliento, breath
? Algo que un niño rompe jugando|Something a kid breaks while playing
33 Una ventana|A window : ventana, vidrio, window, glass
26 Un florero|A vase : florero, jarron, vase, planta, plant
16 La tele|The TV : tele, tv, television, pantalla, screen
11 Un hueso|A bone : hueso, brazo, pierna, bone, arm, leg
8 Un juguete|A toy : juguete, toy
6 La lámpara|A lamp : lampara, lamp, foco
? Algo que la gente hace en el coche cuando va sola|Something people do in the car alone
46 Cantar|Sing : cantar, sing, musica, song, music, karaoke
18 Hablar solos|Talk to themselves : hablar, talk, solo
13 Picarse la nariz|Pick their nose : nariz, moco, nose
11 Insultar a otros|Insult other drivers : insultar, gritar, pelear, groseria, insult, yell, swear, curse, scream
7 Comer|Eat : comer, eat, food
5 Llorar|Cry : llorar, cry
? Una mascota fácil de cuidar|A pet that's easy to take care of
35 Un pez|A fish : pez, pescado, fish
23 Un gato|A cat : gato, cat
15 Una tortuga|A turtle : tortuga, turtle
11 Un hámster|A hamster : hamster, raton, mouse, cuyo, conejo, rabbit
9 Un perro|A dog : perro, dog
7 Un pájaro|A bird : pajaro, perico, bird, canario, parrot, loro
? Algo que haces para dormirte|Something you do to fall asleep
28 Ver el celular|Look at your phone : celular, telefono, phone, tiktok, video, instagram
22 Ver la tele|Watch TV : tele, tv, serie, netflix, pelicula, movie, show
16 Contar ovejas|Count sheep : oveja, contar, sheep, count
13 Escuchar música|Listen to music : musica, music, lluvia, rain, podcast, ruido
12 Leer|Read : leer, libro, read, book
9 Tomar un té|Drink tea : te, leche, tea, milk
? Un trabajo donde te gritan mucho|A job where people yell at you
29 Mesero|Waiter : mesero, camarero, waiter, waitress, server, restaurante, restaurant
22 Árbitro|Referee : arbitro, referee, ref, umpire
18 Centro de llamadas|Call center : llamadas, call center, telefono, servicio cliente, customer service
14 Maestro|Teacher : maestro, profesor, teacher
10 Cocinero|Cook : cocinero, chef, cook, cocina, kitchen
7 Militar|Soldier : militar, soldado, soldier, army, ejercito
? Algo que la gente presume en redes|Something people show off online
32 Viajes|Trips : viaje, vacacion, playa, trip, travel, vacation, beach
21 Su cuerpo|Their body : cuerpo, gym, gimnasio, musculo, body, muscle
17 Su pareja|Their partner : pareja, novio, novia, amor, boyfriend, girlfriend, relationship, husband, wife
13 Comida|Food : comida, food, restaurante, restaurant
10 Coche o dinero|Car or money : coche, carro, dinero, car, money, lujo, luxury, ropa, clothes
7 Los hijos|Their kids : hijo, bebe, kid, baby, children
? Algo que se come en Navidad|Something you eat at Christmas
32 Tamales|Tamales : tamal, tamale, hallaca
22 Pavo|Turkey : pavo, turkey, guajolote
18 Pierna o lechón|Roast pork : pierna, lechon, cerdo, puerco, pork, pernil, ham, jamon
12 Bacalao|Codfish : bacalao, cod, pescado, fish
9 Ponche|Punch : ponche, punch, coquito, champurrado, chocolate
7 Ensalada de manzana|Apple salad : ensalada, salad, manzana, apple
? Algo que siempre pide el que nunca trae|Something people always borrow
32 Un cargador|A charger : cargador, charger
25 Dinero|Money : dinero, money, plata, cash, lana
17 Una pluma|A pen : pluma, lapiz, boligrafo, pen, pencil
11 Un encendedor|A lighter : encendedor, lighter, fuego, cigarro, cigarette
9 Azúcar o sal|Sugar or salt : azucar, sal, sugar, salt
6 Ropa|Clothes : ropa, clothes, camisa, zapato, shoe
? Algo que da miedo en la noche|Something scary at night
30 Ruidos raros|Strange noises : ruido, sonido, noise, sound
23 Fantasmas|Ghosts : fantasma, espiritu, llorona, ghost, spirit, monstruo, monster
17 La oscuridad|The dark : oscuridad, oscuro, dark, darkness, sombra, shadow
14 Ladrones|Thieves : ladron, ratero, thief, robber, burglar, robo
10 Caminar solo en la calle|Walking alone outside : caminar, calle, walk, street, solo, alone
6 Cucarachas|Cockroaches : cucaracha, arana, cockroach, spider, roach, bug
? Algo que haces cuando llega visita sin avisar|Something you do when guests show up by surprise
35 Limpiar rapidísimo|Clean super fast : limpiar, recoger, clean, barrer, ordenar, tidy
21 Fingir que no estás|Pretend you're not home : fingir, esconder, hide, pretend, silencio, quiet
16 Cambiarte de ropa|Change clothes : cambiar, ropa, vestir, clothes, dress, change, brasier, bra
13 Ofrecer café|Offer coffee : cafe, ofrecer, comida, coffee, food, offer, agua, water
9 Esconder el desorden|Hide the mess : desorden, tirar closet, mess, closet
6 Quejarte en voz baja|Complain quietly : quejar, maldecir, complain, curse
? Algo que no le dirías a tu suegra|Something you'd never tell your mother-in-law
36 Que cocina mal|That she can't cook : cocina, comida, cook, food, sazon
22 Que se vaya a su casa|To go home : vaya, casa, go, home, leave, visita
16 Que se ve vieja|That she looks old : vieja, gorda, old, fat, fea, ugly, edad, age
14 Que no te cae bien|That you don't like her : cae, odio, like, hate, metiche, nosy
12 Cosas de tu pareja|Secrets about your partner : secreto, pareja, hijo, secret, son, daughter, intimo
? Un animal que no quieres en tu casa|An animal you don't want in your house
31 Rata|Rat : rata, raton, rat, mouse, mice
26 Cucaracha|Cockroach : cucaracha, cockroach, roach
19 Serpiente|Snake : serpiente, vibora, culebra, snake
12 Araña|Spider : arana, spider, tarantula
7 Alacrán|Scorpion : alacran, escorpion, scorpion
5 Cocodrilo|Crocodile : cocodrilo, leon, tigre, crocodile, lion, tiger, alligator, oso, bear
? Algo que haces mil veces antes de una cita|Something you do a lot before a date
32 Cambiarte de ropa|Change clothes : ropa, cambiar, clothes, outfit, vestir, change
24 Verte al espejo|Look in the mirror : espejo, mirror, peinar, pelo, hair
18 Ponerte perfume|Put on perfume : perfume, colonia, cologne, desodorante, deodorant
11 Lavarte los dientes|Brush your teeth : diente, teeth, brush, menta, mint
9 Revisar el celular|Check your phone : celular, telefono, phone, mensaje, text
6 Ir al baño|Go to the bathroom : bano, bathroom, pee, orinar, toilet
? Algo que hacen los papás en las fiestas de sus hijos|Something parents do at their kids' parties
27 Bailar y dar pena|Dance and embarrass them : bailar, baile, dance, pena, embarrass
25 Tomar mil fotos|Take a million photos : foto, video, grabar, photo, picture, film
18 Vigilar|Watch everyone : vigilar, cuidar, mirar, espiar, watch, spy, guard
13 Emborracharse|Get drunk : tomar, borracho, cerveza, drunk, drink, beer
10 Contar historias vergonzosas|Tell embarrassing stories : historia, contar, story, tell
7 Repartir comida|Serve food : comida, servir, food, serve, pastel, cake
? Una palabra que usan los latinos para decir “amigo”|A word Latinos use for “friend”
23 Güey|Güey : guey, wey, way, buey
18 Parce|Parce : parce, parcero
16 Pana|Pana : pana, panita
14 Compa|Compa : compa, compadre
12 Hermano|Bro : hermano, mano, bro, brother, mijo
9 Asere|Asere : asere, acere
8 Che|Che : che, boludo
? Un país latino famoso por su comida|A Latin country famous for its food
38 México|Mexico : mexico, mejico
24 Perú|Peru : peru
13 Argentina|Argentina : argentina
10 Colombia|Colombia : colombia
8 Cuba|Cuba : cuba
7 Venezuela|Venezuela : venezuela, venezuela
? Algo que se hace con una tortilla|Something you make with a tortilla
37 Tacos|Tacos : taco
23 Quesadilla|Quesadilla : quesadilla, queso, cheese
14 Burrito|Burrito : burrito
11 Enchiladas|Enchiladas : enchilada
8 Totopos|Chips : totopo, chip, nacho, tostada
6 Usarla de cuchara|Use it as a spoon : cuchara, spoon, sopa, soup, plato, plate
? Algo que se quema en la cocina|Something people burn in the kitchen
31 El arroz|Rice : arroz, rice
22 Las tortillas|Tortillas : tortilla, arepa
16 Los frijoles|Beans : frijol, bean, habichuela
12 El pan|Toast : pan, bread, toast
11 Los dedos|Their fingers : dedo, mano, finger, hand
7 La carne|Meat : carne, meat, pollo, chicken, steak
? Algo que cuesta mucho y dura poco|Something expensive that doesn't last
26 Una boda|A wedding : boda, wedding, fiesta, party, quince
22 Las vacaciones|Vacation : vacacion, viaje, trip, vacation, travel
18 Un celular|A phone : celular, telefono, phone, iphone, bateria
14 La gasolina|Gas : gasolina, gas, fuel
11 El amor|Love : amor, novio, love, relacion, relationship, matrimonio, marriage
9 Un concierto|A concert : concierto, concert, boleto, ticket, partido
? Algo que haces cuando te ganas la lotería|Something you do if you win the lottery
28 Comprar una casa|Buy a house : casa, house, home, mansion
22 Viajar|Travel : viajar, viaje, travel, trip, mundo, world
17 Renunciar|Quit your job : renunciar, trabajo, quit, job, work
13 No decirle a nadie|Tell nobody : nadie, callar, secreto, nobody, secret, esconder, hide
11 Comprar un coche|Buy a car : coche, carro, auto, car, ferrari
9 Ayudar a la familia|Help the family : familia, mama, ayudar, family, mom, help
? Algo que la gente hace en una boda|Something people do at a wedding
28 Bailar|Dance : bailar, baile, dance
23 Emborracharse|Get drunk : tomar, borracho, drunk, drink, beber, brindar, toast
17 Llorar|Cry : llorar, cry
14 Comer|Eat : comer, cenar, eat, cake, pastel, food
10 Criticar el vestido|Criticize the dress : criticar, vestido, dress, chisme, criticize, gossip
8 Atrapar el ramo|Catch the bouquet : ramo, bouquet, flor, flower
? Una mentira que todos han dicho|A lie everyone has told
30 “Ya voy llegando”|“I'm almost there” : llegando, camino, almost, way, llego, there
22 “Estoy bien”|“I'm fine” : bien, fine, ok, okay
17 “No vi tu mensaje”|“I didn't see your text” : mensaje, vi, text, see, message
12 “Mañana empiezo la dieta”|“My diet starts tomorrow” : dieta, manana, diet, gym, ejercicio, tomorrow
11 “Estoy enfermo”|“I'm sick” : enfermo, enferma, sick, ill
8 “Me encanta tu regalo”|“I love your gift” : regalo, encanta, gift, present
? Algo que siempre está sucio en una casa|Something that's always dirty in a house
29 Los platos|The dishes : plato, dish, traste, fregadero, sink, cocina, kitchen
24 El baño|The bathroom : bano, bathroom, toilet, inodoro, ducha, shower
17 El piso|The floor : piso, suelo, floor
12 La ropa|The laundry : ropa, laundry, clothes
10 El microondas|The microwave : microondas, estufa, horno, microwave, stove, oven
8 El cuarto del adolescente|The teenager's room : cuarto, room, adolescente, teenager, recamara, bedroom
? Algo que hay en toda oficina|Something every office has
28 Una cafetera|A coffee maker : cafe, cafetera, coffee
24 Computadoras|Computers : computadora, computer, laptop, pc
16 Una impresora que no sirve|A broken printer : impresora, printer, copiadora
14 Alguien insoportable|Someone annoying : insoportable, jefe, boss, annoying, chismoso, gossip, karen
10 Escritorios|Desks : escritorio, silla, desk, chair
8 Juntas inútiles|Useless meetings : junta, reunion, meeting
? Algo que haces cuando estás aburrido|Something you do when you're bored
33 Ver el celular|Look at your phone : celular, telefono, phone, tiktok, redes, instagram, scroll
23 Comer|Eat : comer, refri, eat, snack, fridge
16 Dormir|Sleep : dormir, siesta, sleep, nap
13 Ver la tele|Watch TV : tele, tv, serie, netflix, pelicula, movie
9 Molestar a alguien|Bother someone : molestar, hermano, bother, annoy
6 Limpiar|Clean : limpiar, clean
? Un superpoder que todos quieren|A superpower everybody wants
33 Volar|Fly : volar, fly, flying
26 Ser invisible|Be invisible : invisible, invisibilidad, invisibility
15 Leer la mente|Read minds : mente, mind, pensamiento, thought
11 Teletransportarse|Teleport : teletransportar, teleport, teletransportacion
9 Súper fuerza|Super strength : fuerza, fuerte, strength, strong
6 Viajar en el tiempo|Time travel : tiempo, time, parar
? Algo que se compra y casi no se usa|Something people buy and barely use
34 Una caminadora|A treadmill : caminadora, ejercicio, pesa, bicicleta, treadmill, exercise, weight, bike, gym, gimnasio
20 Ropa|Clothes : ropa, clothes, vestido, dress
16 Zapatos|Shoes : zapato, tacon, shoe, heel
13 Libros|Books : libro, book
10 Aparatos de cocina|Kitchen gadgets : licuadora, cocina, freidora, blender, kitchen, gadget, airfryer, fryer
7 Maquillaje|Makeup : maquillaje, makeup, crema, cream
? Algo que siempre pasa en una telenovela|Something that always happens in a soap opera
29 Una cachetada|A slap : cachetada, bofetada, slap
22 Un embarazo sorpresa|A surprise pregnancy : embarazo, embarazada, hijo, bebe, pregnant, pregnancy, baby
17 Una boda interrumpida|An interrupted wedding : boda, wedding, oponer
13 Alguien pierde la memoria|Somebody loses their memory : memoria, amnesia, memory, coma
11 Un gemelo malvado|An evil twin : gemelo, gemela, twin, villana, villain
8 La sirvienta es millonaria|The maid is rich : millonaria, rica, pobre, rich, maid, sirvienta, millionaire, herencia
? Algo que llevas en una mochila de escuela|Something in a school backpack
28 Cuadernos|Notebooks : cuaderno, libreta, notebook
23 Lápices|Pencils : lapiz, pluma, pencil, pen, color
18 Libros|Books : libro, book
14 Lonche|Lunch : lonche, comida, lunch, food, snack, sandwich, torta
10 Celular|Phone : celular, telefono, phone, cargador, tablet, computadora, laptop
7 Tarea sin hacer|Unfinished homework : tarea, homework
? Un regalo que nadie quiere|A gift nobody wants
38 Calcetines|Socks : calcetin, media, sock
19 Una taza|A mug : taza, mug, cup, vaso
14 Ropa interior|Underwear : calzon, interior, underwear, boxer
12 Una vela|A candle : vela, candle
10 Un suéter feo|An ugly sweater : sueter, sweater, ropa, clothes
7 Una báscula|A scale : bascula, scale, dieta, balanza
? Algo que haces en un velorio|Something people do at a wake
27 Llorar|Cry : llorar, cry
24 Tomar café|Drink coffee : cafe, coffee, pan
18 Rezar|Pray : rezar, rosario, pray, rosary, prayer
14 Contar chistes|Tell jokes : chiste, reir, joke, laugh
10 Dar el pésame|Give condolences : pesame, abrazar, hug, condolence, abrazo, sorry
7 Ver quién no fue|See who didn't come : quien, chisme, who, gossip, criticar
? Algo que te hace enojar en el súper|Something that annoys you at the grocery store
35 Las filas largas|Long lines : fila, cola, line, esperar, wait
23 Los precios|The prices : precio, caro, price, expensive
15 Una sola caja abierta|Only one register open : caja, cajero, register, cashier, checkout
11 Niños gritando|Screaming kids : nino, kid, gritar, llorar, scream, cry
9 El carrito con la rueda mala|A cart with a bad wheel : carrito, rueda, cart, wheel
7 No encontrar algo|Not finding something : encontrar, cambiaron, find
? Algo que haces cuando te duele la cabeza|Something you do when your head hurts
42 Tomar una pastilla|Take a pill : pastilla, aspirina, medicina, pill, medicine, aspirin, tylenol, ibuprofeno, advil
23 Dormir|Sleep : dormir, acostar, sleep, lie down, descansar, rest
13 Tomar agua|Drink water : agua, water
10 Apagar la luz|Turn off the lights : luz, oscuro, light, dark
7 Ponerte Vaporub|Put on Vicks : vaporub, vick, vicks
5 Culpar al celular|Blame the phone : celular, phone, pantalla, screen
? Un deporte donde te puedes lastimar|A sport where you can get hurt
27 Boxeo|Boxing : box, boxeo, boxing, lucha, wrestling, mma, ufc
24 Futbol|Soccer : futbol, soccer
20 Futbol americano|American football : americano, football, nfl, rugby
12 Patineta|Skateboarding : patineta, skate, patinar, skateboard
9 Básquetbol|Basketball : basquet, basketball, basquetbol
8 Esquí|Skiing : esqui, ski, snowboard, nieve, snow
? Algo que un latino le pone a la comida|Something Latinos put on their food
33 Limón|Lime : limon, lime, lemon
27 Chile o salsa|Chili or hot sauce : chile, salsa, picante, hot, sauce, chili, tajin, valentina, spicy
14 Sal|Salt : sal, salt
10 Aguacate|Avocado : aguacate, avocado, guacamole, palta
9 Queso|Cheese : queso, cheese, crema, cream
7 Cilantro|Cilantro : cilantro, cebolla, onion, ajo, garlic
? Algo que haces cuando pierde tu equipo|Something you do when your team loses
29 Culpar al árbitro|Blame the referee : arbitro, referee, ref
24 Gritar|Yell : gritar, yell, scream, groseria, swear, maldecir
18 Apagar la tele|Turn off the TV : apagar, tele, tv, off
13 Llorar|Cry : llorar, cry, triste, sad
9 Tomar|Drink : tomar, beber, cerveza, drink, beer
7 Decir que ni te importaba|Say you didn't care : importar, importaba, care, igual
? Algo que un vecino hace y molesta|Something annoying a neighbor does
40 Música a todo volumen|Loud music : musica, volumen, ruido, music, noise, loud, fiesta, party
17 Chismear|Gossip : chisme, chismear, gossip, metiche, nosy, espiar, spy
14 Su perro ladra|Their dog barks : perro, ladrar, dog, bark
12 Robarte el estacionamiento|Take your parking spot : estacionamiento, estacionar, parking, coche, car
9 Pedir cosas|Borrow things : pedir, prestado, borrow, ask
6 Poner basura|Leave trash : basura, trash, garbage
? Algo que hace un papá latino en el asador|Something a Latino dad does at the grill
27 Tomar cerveza|Drink beer : cerveza, beer, tomar, drink
23 No dejar que nadie lo toque|Let nobody else touch it : nadie, tocar, nobody, touch, dejar
18 Poner música|Play music : musica, music, cantar, sing
15 Quemar la carne|Burn the meat : quemar, burn, carne, meat
10 Echarle aire con un cartón|Fan it with cardboard : aire, carton, abanicar, fan, cardboard, soplar, blow
6 Dar pruebitas|Give out samples : probar, prueba, sample, taste, comer, eat
? Algo que es difícil dejar|Something hard to quit
31 Fumar|Smoking : fumar, cigarro, smoke, cigarette, vape
22 El celular|Your phone : celular, telefono, phone, redes, tiktok, instagram, social
16 El azúcar|Sugar : azucar, dulce, refresco, sugar, soda, candy, chocolate, coca
13 Un ex|An ex : ex, novio, novia, love, amor, toxico
11 El café|Coffee : cafe, coffee
6 El alcohol|Alcohol : alcohol, cerveza, beer, tomar, drinking
? Algo que ves en un quinceañera|Something you see at a quinceañera
30 Un vestido enorme|A huge dress : vestido, dress
20 El vals|The waltz : vals, waltz, baile, dance, bailar
16 Chambelanes|The court : chambelan, dama, court, escort, chamberlain
13 Un pastel de muchos pisos|A giant cake : pastel, cake, torta
10 La corona|The crown : corona, tiara, crown
8 El papá llorando|Dad crying : papa, llorar, dad, cry, father
? Algo que la gente hace en el elevador|Something people do in an elevator
34 Ver el celular|Look at their phone : celular, telefono, phone
20 No hablar|Stay silent : hablar, callado, silencio, silent, quiet, silence
15 Verse al espejo|Look in the mirror : espejo, mirror
13 Hablar del clima|Talk about the weather : clima, calor, weather, hot
10 Apretar el botón mil veces|Press the button a lot : boton, apretar, button, press
6 Echarse un gas|Pass gas : gas, pedo, fart
? Algo que haces cuando no quieres contestar una llamada|Something you do when you don't want to answer a call
37 Dejarlo sonar|Let it ring : sonar, ring, ignorar, ignore, dejar
20 Mandar mensaje|Send a text : mensaje, text, message
17 Ponerlo en silencio|Silence it : silencio, volumen, silence, mute
14 Colgar|Hang up : colgar, rechazar, hang, decline, reject
8 Decir que estás ocupado|Say you're busy : ocupado, busy, manejando, driving
? Una fruta tropical|A tropical fruit
35 Mango|Mango : mango
22 Piña|Pineapple : pina, pineapple
14 Plátano|Banana : platano, banana, guineo, banano
11 Papaya|Papaya : papaya, fruta bomba, lechosa
9 Coco|Coconut : coco, coconut
6 Guayaba|Guava : guayaba, guava, maracuya, parcha, passion
? Algo que encuentras debajo del sillón|Something you find under the couch
28 Polvo|Dust : polvo, dust, pelusa, basura, trash
23 Monedas|Coins : moneda, dinero, coin, money
19 El control|The remote : control, remote
13 Juguetes|Toys : juguete, lego, toy
10 Comida|Food : comida, dulce, migaja, food, candy, crumb, palomita, popcorn
6 Un calcetín|A sock : calcetin, chancla, sock, sandal, zapato, shoe
? Algo que usa mamá para disciplinar|Something mom uses for discipline
51 La chancla|The chancla : chancla, sandalia, sandal, flip flop, slipper, pantufla, zapato, shoe
19 La mirada|The look : mirada, ojo, look, eye, stare
13 El cinturón|The belt : cinturon, cinto, correa, belt
9 Quitarte el celular|Taking your phone : celular, telefono, phone, castigo, ground
6 Tu nombre completo|Your full name : nombre, name
? Algo que ves en un camión o autobús lleno|Something you see on a crowded bus
26 Alguien dormido|Someone sleeping : dormido, dormir, sleep, asleep
22 Un vendedor|Someone selling things : vendedor, vender, sell, seller, vendor, cantante, singer
18 Gente parada|People standing : parado, parada, stand, apretado, squeezed
15 Un bebé llorando|A crying baby : bebe, llorar, baby, cry
11 Música sin audífonos|Music with no headphones : musica, audifono, music, headphone, bocina, speaker
6 Mal olor|A bad smell : olor, sudor, smell, sweat
? Algo que se hace en la primera cita|Something people do on a first date
31 Cenar|Have dinner : cenar, comer, restaurante, dinner, eat, restaurant
22 Ir al cine|Go to the movies : cine, pelicula, movie
17 Tomar café|Get coffee : cafe, coffee, helado, ice cream
12 Mentir un poco|Lie a little : mentir, presumir, lie, brag
11 Caminar|Take a walk : caminar, parque, walk, park
7 Besarse|Kiss : beso, besar, kiss
? Algo que haces cuando escuchas chisme|Something you do when you hear gossip
33 Contarlo|Tell someone else : contar, tell, decir, repetir, share, spread
24 Acercarte|Get closer : acercar, oreja, closer, ear, escuchar, listen
17 Pedir detalles|Ask for details : detalle, preguntar, detail, ask, question
14 Fingir que no te importa|Pretend you don't care : fingir, importar, pretend, care
12 Decir “no puede ser”|Say “no way” : puede, way, sorprender, shock, gasp, wow
? Una razón para llamar a mamá|A reason to call mom
29 Una receta|A recipe : receta, cocinar, recipe, cook
23 Pedir dinero|Ask for money : dinero, money, prestado
19 Estás enfermo|You're sick : enfermo, enferma, sick, medicina, medicine, fiebre
14 Extrañarla|You miss her : extranar, saludar, miss, hello, love
9 Cómo lavar algo|How to wash something : lavar, mancha, wash, stain, laundry
6 Su cumpleaños|Her birthday : cumpleanos, birthday, dia madre
? Algo que hay en el refrigerador de toda la gente|Something in everybody's fridge
26 Huevos|Eggs : huevo, egg, blanquillo
22 Leche|Milk : leche, milk
17 Un bote de helado con frijoles|An ice cream tub with beans : frijol, helado, bean, ice cream, sobra, leftover
14 Agua|Water : agua, water, refresco, soda, juice, jugo
12 Salsas|Sauces : salsa, catsup, mayonesa, ketchup, sauce, mayo, mostaza, mustard
9 Queso|Cheese : queso, jamon, cheese, ham
? Algo que haces cuando te subes a una báscula|Something you do before stepping on a scale
30 Quitarte los zapatos|Take off your shoes : zapato, shoe
25 Quitarte la ropa|Take off your clothes : ropa, desnudar, clothes, naked
17 Ir al baño|Go to the bathroom : bano, bathroom, pee, poop
13 Rezar|Pray : rezar, pray, dios, god
9 Aguantar la respiración|Hold your breath : respirar, respiracion, breath, panza
6 Cerrar los ojos|Close your eyes : ojo, eye, cerrar
? Un ingrediente que lleva todo guiso latino|An ingredient in every Latino stew
29 Ajo|Garlic : ajo, garlic
26 Cebolla|Onion : cebolla, onion
18 Tomate|Tomato : tomate, jitomate, tomato
12 Cilantro|Cilantro : cilantro, culantro
9 Caldo de cubito|Bouillon cube : cubito, consome, bouillon, maggi, knorr, sazon, goya, adobo
6 Papa|Potato : papa, potato, patata
? Algo que haces en Año Nuevo|Something you do on New Year's Eve
33 Comer doce uvas|Eat twelve grapes : uva, grape
19 Abrazar a todos|Hug everybody : abrazar, abrazo, hug, beso, kiss
16 Fuegos artificiales|Fireworks : fuego, cohete, firework
13 Correr con una maleta|Run with a suitcase : maleta, suitcase, luggage, correr
11 Calzones rojos o amarillos|Red or yellow underwear : calzon, interior, underwear, rojo, red, yellow, amarillo
8 Hacer promesas|Make resolutions : promesa, proposito, resolution, promise, dieta
? Algo que dice un vendedor|Something a salesperson says
29 “Está en oferta”|“It's on sale” : oferta, descuento, sale, discount, promocion, barato, cheap
23 “¿Le puedo ayudar?”|“Can I help you?” : ayudar, help
19 “Se le ve muy bien”|“It looks great on you” : ve, look, great, bonito, good
14 “Es el último”|“It's the last one” : ultimo, last, only
10 “Es de buena calidad”|“It's good quality” : calidad, garantia, quality, original, warranty
? Algo que la gente cuida más que su salud|Something people take better care of than their health
31 Su celular|Their phone : celular, telefono, phone
27 Su coche|Their car : coche, carro, auto, car
17 Su dinero|Their money : dinero, money, trabajo, job, work
13 Su pelo|Their hair : pelo, cabello, hair, unas, nail
11 Su perro|Their dog : perro, mascota, dog, pet, gato, cat
? Un lugar donde siempre hay que esperar|A place where you always wait
35 El doctor|The doctor's : doctor, hospital, medico, clinica, clinic, emergencia, emergency, dentista, dentist
23 El banco|The bank : banco, bank
17 Trámites del gobierno|Government offices : gobierno, tramite, dmv, licencia, license, government, visa, embajada, inmigracion, immigration
11 El aeropuerto|The airport : aeropuerto, airport, avion
8 La peluquería|The hairdresser : peluqueria, salon, barberia, barber, hairdresser
6 El súper|The grocery store : super, supermercado, walmart, grocery, tienda, store
? Algo que hacen los niños para no ir a la escuela|Something kids do to skip school
44 Fingir que están enfermos|Pretend to be sick : enfermo, fingir, sick, dolor, panza, stomach, fiebre, fever, tos
19 Llorar|Cry : llorar, cry, berrinche, tantrum
15 No levantarse|Not get up : levantar, dormir, cama, bed, sleep, dormido
12 Esconderse|Hide : esconder, hide
10 Decir que no hay clases|Say there's no school : clase, school, feriado, holiday, mentir, lie
? Algo que pesa mucho|Something very heavy
28 Un elefante|An elephant : elefante, ballena, elephant, whale, hipopotamo
22 Un coche|A car : coche, carro, camion, car, truck, avion, plane
16 Un refrigerador|A fridge : refrigerador, nevera, refri, fridge, lavadora, mueble, piano, furniture
13 Las bolsas del súper|Grocery bags : bolsa, bag, mochila, maleta, suitcase
11 La culpa|Guilt : culpa, conciencia, guilt, problema, deuda, debt
10 Una piedra|A rock : piedra, roca, rock, stone
? Algo que se hace con los ojos cerrados|Something you do with your eyes closed
36 Dormir|Sleep : dormir, sleep, sonar, dream
23 Besar|Kiss : besar, beso, kiss
17 Rezar|Pray : rezar, pray, orar, meditar, meditate
12 Estornudar|Sneeze : estornudar, sneeze
12 Pegarle a la piñata|Hit the piñata : pinata, hit
? Algo que siempre está frío|Something that's always cold
34 El hielo|Ice : hielo, ice, helado, congelador, freezer, refrigerador, fridge
21 Los pies de tu pareja|Your partner's feet : pie, feet, foot, mano, hand
17 El agua de la regadera|The shower water : agua, regadera, ducha, water, shower
15 El corazón de tu ex|Your ex's heart : corazon, ex, heart
13 La oficina|The office : oficina, office, cine, movie, aire, hospital
? Algo con lo que sueña la gente|Something people dream about
29 Dinero|Money : dinero, rico, money, rich, loteria, lottery
23 Que se caen|Falling : caer, fall, falling, caen
18 Alguien que les gusta|Their crush : gusta, amor, crush, love, ex, novio
15 Que vuelan|Flying : volar, vuelan, fly
9 Que se les caen los dientes|Their teeth falling out : diente, teeth, tooth
6 Que van desnudos|Being naked : desnudo, naked
? Algo que hace un turista|Something tourists do
37 Tomar fotos|Take photos : foto, selfie, photo, picture
20 Perderse|Get lost : perder, lost, mapa, map
17 Comprar recuerdos|Buy souvenirs : recuerdo, comprar, souvenir, shop, iman, magnet, buy
14 Pagar de más|Pay too much : pagar, caro, pay, estafa, scam
12 Quemarse con el sol|Get sunburned : quemar, sol, sunburn, sun, burn
? Algo que un gato hace solo para molestar|Something a cat does just to annoy you
35 Tirar cosas|Knock things over : tirar, vaso, knock, push, throw
23 Arañar los muebles|Scratch the furniture : aranar, mueble, scratch, sillon, couch, furniture
18 Despertarte|Wake you up : despertar, wake, maullar, meow
14 Ignorarte|Ignore you : ignorar, ignore
10 Acostarse en el teclado|Lie on the keyboard : teclado, computadora, keyboard, laptop, computer, acostar
? Un baile latino|A Latin dance
31 Salsa|Salsa : salsa
22 Bachata|Bachata : bachata
17 Cumbia|Cumbia : cumbia
13 Merengue|Merengue : merengue
9 Tango|Tango : tango
8 Reguetón|Reggaeton : regueton, reggaeton, perreo, regaeton
? Algo que hace el maestro cuando la clase no se calla|Something a teacher does when the class won't be quiet
36 Gritar|Yell : gritar, yell, scream, shout
21 Quedarse callado mirando|Stare in silence : callado, mirar, stare, silence, silent, quedar
17 Poner examen|Give a test : examen, test, quiz, exam
14 Mandar a la dirección|Send someone to the office : direccion, director, office, principal, sacar
12 Quitar el recreo|Take away recess : recreo, recess, tarea, homework
? Algo que una persona de 90 años dice|Something a 90-year-old says
31 “En mis tiempos...”|“Back in my day...” : tiempo, antes, day, back, before, epoca
22 “¿Qué dijiste?”|“What did you say?” : que, dijiste, what, say, oigo, hear
19 “Me duele todo”|“Everything hurts” : duele, dolor, hurt, pain, espalda, rodilla, back pain
15 “Estás muy flaco, come”|“You're so skinny, eat” : flaco, flaca, comer, come, skinny, eat
13 “¿Y el novio?”|“Are you dating anyone?” : novio, novia, casar, boyfriend, girlfriend, married, dating
? Algo que gritas en un concierto|Something you yell at a concert
33 “¡Otra, otra!”|“Encore!” : otra, encore, one more, more
25 “¡Te amo!”|“I love you!” : amo, love, quiero
18 La letra de la canción|The lyrics : letra, cancion, lyric, song, cantar
13 El nombre del cantante|The singer's name : nombre, name, cantante, singer
11 “¡Siéntate, no veo!”|“Sit down, I can't see!” : sientate, veo, sit, see, sentar
? Algo que se hace antes de un viaje|Something you do before a trip
31 La maleta|Pack : maleta, empacar, pack, suitcase, bag
21 Comprar boletos|Buy tickets : boleto, ticket, vuelo, flight, reservar, book, hotel
17 Ir al baño|Go to the bathroom : bano, bathroom, pee
13 Cargar gasolina|Get gas : gasolina, gas, coche, car
10 Revisar si apagaste la estufa|Check the stove is off : estufa, puerta, stove, door, lock, gas estufa
8 Comprar comida|Buy snacks : comida, botana, snack, food, torta, sandwich
? Algo que haces cuando el wifi no sirve|Something you do when the wifi doesn't work
41 Reiniciar el módem|Restart the router : reiniciar, modem, router, apagar, restart, reset, desconectar, unplug
19 Usar tus datos|Use your data : dato, data
16 Llamar a la compañía|Call the company : llamar, compania, call, company
13 Gritar|Yell : gritar, yell, enojar, angry, mad, llorar
11 Robarle al vecino|Use the neighbor's : vecino, neighbor
? Algo que está de moda y no entiendes|A trend you don't understand
30 Los pantalones rotos|Ripped jeans : pantalon, roto, jean, pants, ripped, holgado, baggy
23 Los bailes de TikTok|TikTok dances : tiktok, baile, dance, reto, challenge
18 El café de ocho dólares|Eight-dollar coffee : cafe, starbucks, coffee, matcha
16 Las palabras nuevas|New slang : palabra, slang, word, six seven
13 Las zapatillas feas|Ugly shoes : zapato, tenis, crocs, shoe, sneaker, zapatilla
? Algo que se puede partir en dos|Something you can split in two
28 Un pan o torta|Bread or a sandwich : pan, torta, sandwich, bread, pizza, galleta, cookie
22 La cuenta|The bill : cuenta, bill, check, gasto
19 El corazón|A heart : corazon, heart
17 Una naranja|An orange : naranja, manzana, orange, apple, fruta, fruit, limon, aguacate
14 Un chicle|Gum : chicle, chocolate, gum, dulce, candy
? Algo que nunca le prestas a nadie|Something you never lend anyone
32 El cepillo de dientes|Your toothbrush : cepillo, toothbrush
22 Dinero|Money : dinero, money, tarjeta, card
18 El coche|Your car : coche, carro, car
14 La pareja|Your partner : pareja, novio, novia, esposo, esposa, boyfriend, girlfriend, husband, wife
14 Ropa interior|Underwear : calzon, interior, underwear
? Algo que hacen los hermanos|Something siblings do
38 Pelear|Fight : pelear, fight, pelea, pegar, hit, argue
20 Acusarse con mamá|Tell on each other : acusar, chismoso, tell, snitch, mama, mom
17 Robarse la ropa|Steal each other's clothes : ropa, robar, clothes, steal
14 Jugar|Play : jugar, play
11 Decirte que eres adoptado|Say you're adopted : adoptado, adoptada, adopted, basura
? Una cosa que haces y luego te arrepientes|Something you do and then regret
29 Escribirle a tu ex|Text your ex : ex, escribir, mensaje, text
24 Tomar de más|Drink too much : tomar, beber, cruda, drink, drunk, resaca
19 Comer demasiado|Eat too much : comer, eat, picante, spicy
15 Gastar dinero|Spend money : gastar, comprar, spend, buy, dinero, money
13 Cortarte el pelo|Cut your own hair : pelo, cabello, fleco, hair, bangs, tatuaje, tattoo
? Algo que se dice cuando alguien estornuda|Something people say when someone sneezes
52 Salud|Bless you : salud, bless, health, gesundheit
20 Dinero y amor|Money and love : dinero, amor, money, love
14 Jesús|Jesus : jesus, dios, god
14 “¡Tápate la boca!”|“Cover your mouth!” : tapate, boca, cover, mouth, gripa, covid
? Algo que ves en el cuarto de un adolescente|Something you see in a teenager's room
29 Ropa en el piso|Clothes on the floor : ropa, clothes, desorden, mess
21 Platos sucios|Dirty dishes : plato, vaso, dish, cup, comida, food
18 Videojuegos|Video games : videojuego, consola, playstation, xbox, game, computadora, computer
14 Pósters|Posters : poster, foto, cartel
11 Audífonos|Headphones : audifono, celular, headphone, phone, cargador
7 Un olor misterioso|A mysterious smell : olor, smell, calcetin, sock
? Algo que hace la gente en el gimnasio|Something people do at the gym
31 Tomarse fotos|Take selfies : foto, selfie, espejo, photo, mirror, picture
25 Levantar pesas|Lift weights : pesa, levantar, weight, lift
18 Correr|Run : correr, caminadora, run, treadmill, cardio
14 Platicar|Chat : platicar, hablar, chat, talk, ligar, flirt
12 Usar el celular en la máquina|Sit on the machine texting : celular, maquina, phone, machine, sentar, sit
? Una cosa pequeña que duele mucho|A small thing that hurts a lot
33 Pisar un Lego|Stepping on a Lego : lego, pisar, step
23 Golpearse el dedo del pie|Stubbing your toe : dedo, pie, toe, mueble
18 Cortarse con papel|A paper cut : papel, paper, cortar, cut
14 Una abeja|A bee sting : abeja, avispa, bee, sting, mosquito, hormiga, ant
12 Una muela|A toothache : muela, diente, tooth, teeth
? Algo que haces en la regadera|Something you do in the shower
41 Cantar|Sing : cantar, sing
23 Pensar en la vida|Think about life : pensar, vida, think, life
14 Ganar discusiones viejas|Win old arguments : discusion, pelear, argument, hablar, talk
13 Lavarte el pelo|Wash your hair : pelo, shampoo, lavar, jabon, hair, wash, soap
9 Gastar toda el agua caliente|Use all the hot water : caliente, agua, hot, water
? Algo que hace llorar a todos|Something that makes everybody cry
33 Cortar cebolla|Cutting onions : cebolla, onion
24 Una película triste|A sad movie : pelicula, movie, coco, titanic, disney, novela
18 La muerte|Death : muerte, funeral, death, morir, die
14 Una despedida|A goodbye : despedida, adios, goodbye, aeropuerto, airport, ruptura, breakup
11 Una canción|A song : cancion, musica, song, music, vicente
? Algo que la gente cree que trae mala suerte|Something people think is bad luck
30 Un gato negro|A black cat : gato, cat, negro, black
26 Romper un espejo|Breaking a mirror : espejo, mirror
18 Pasar debajo de una escalera|Walking under a ladder : escalera, ladder
14 Tirar la sal|Spilling salt : sal, salt
12 El martes 13|Friday the 13th : martes, trece, 13, viernes, friday, tuesday, thirteen
? Algo que hace una persona tacaña|Something a cheap person does
32 No pagar la cuenta|Not pay the bill : cuenta, pagar, cartera, bill, pay, wallet
22 Robarse los sobrecitos|Steal sauce packets : sobre, salsa, servilleta, packet, sauce, napkin, robar, steal, ketchup
18 No dejar propina|Not leave a tip : propina, tip
15 Regalar lo que le regalaron|Regift : regalar, regalo, gift, regift
13 Reusar bolsas y frascos|Reuse bags and jars : bolsa, frasco, reusar, bag, jar, reuse, reciclar
? Algo que pide la gente en una taquería|Something people order at a taco place
35 Tacos al pastor|Tacos al pastor : pastor, taco
22 Un refresco|A soda : refresco, coca, soda, coke, jarrito, bebida, drink
17 Extra salsa|Extra salsa : salsa, sauce, picante
14 Una torta|A torta : torta, sandwich, burrito
12 Sin cebolla|No onions : cebolla, onion, cilantro
? Algo que se compra a última hora|Something people buy at the last minute
34 Un regalo|A gift : regalo, gift, present, juguete
22 Hielo|Ice : hielo, ice
18 Comida|Food : comida, pan, food, bread, tortilla
14 Boletos|Tickets : boleto, ticket
12 Un disfraz|A costume : disfraz, costume
? Algo que haces en una sala de espera|Something you do in a waiting room
38 Ver el celular|Look at your phone : celular, telefono, phone
21 Leer una revista vieja|Read an old magazine : revista, leer, magazine, read, libro
16 Mirar a los demás|Stare at people : mirar, gente, stare, people, watch
14 Dormir|Sleep : dormir, sleep
11 Quejarse|Complain : quejar, complain
? Algo que se te cae al baño|Something people drop in the toilet
51 El celular|Their phone : celular, telefono, phone
18 El papel|The toilet paper : papel, paper
13 Un anillo|A ring : anillo, joya, arete, ring, earring, jewelry
10 El cepillo de dientes|A toothbrush : cepillo, toothbrush, brush
8 Las llaves|Keys : llave, key
? Algo que hace la gente cuando ve una cámara|Something people do when they see a camera
33 Sonreír|Smile : sonreir, sonrisa, smile
23 Saludar|Wave : saludar, wave, hola
18 Esconderse|Hide : esconder, tapar, hide, cover
15 Hacer caras|Make faces : cara, lengua, face, tongue
11 Hacer la señal de paz|Do the peace sign : paz, dedo, peace, finger, pose
? Algo que trae la tía a la comida familiar|Something an aunt brings to the family meal
29 Un postre|A dessert : postre, gelatina, pastel, flan, dessert, cake, jello
25 Chismes|Gossip : chisme, gossip
19 Ensalada|Salad : ensalada, salad
15 Refrescos|Sodas : refresco, bebida, soda, drink
12 Un novio nuevo|A new boyfriend : novio, boyfriend, pareja
? Una pregunta incómoda en la cena familiar|An awkward question at a family dinner
36 “¿Y el novio?”|“Got a boyfriend yet?” : novio, novia, boyfriend, girlfriend, dating, soltera, single
22 “¿Cuándo te casas?”|“When are you getting married?” : casar, casas, boda, married, wedding
18 “¿Y los hijos?”|“When are you having kids?” : hijo, bebe, kid, baby
13 “¿Engordaste?”|“Did you gain weight?” : engordaste, gordo, gorda, peso, weight, fat
11 “¿Cuánto ganas?”|“How much do you make?” : ganas, sueldo, make, money, salary, dinero
? Algo que un perro hace cuando llegas a casa|Something a dog does when you get home
35 Mover la cola|Wag its tail : cola, tail, wag
26 Brincarte encima|Jump on you : brincar, saltar, jump
17 Ladrar|Bark : ladrar, bark
12 Lamerte|Lick you : lamer, lick, beso
10 Traerte un juguete|Bring you a toy : juguete, toy, pelota, ball
? Algo que ves en una casa abandonada|Something you see in an abandoned house
31 Telarañas|Spider webs : telarana, arana, web, spider
22 Polvo|Dust : polvo, dust, sucio, dirt
18 Ratas|Rats : rata, raton, rat, mouse
16 Ventanas rotas|Broken windows : ventana, vidrio, window, glass
13 Fantasmas|Ghosts : fantasma, ghost
? Algo que hace la gente en la playa y se arrepiente|Something people do at the beach and regret
39 No ponerse bloqueador|Not wear sunscreen : bloqueador, quemar, sunscreen, burn, sol
20 Tomar demasiado|Drink too much : tomar, borracho, drink, drunk, alcohol
16 Dejar sus cosas solas|Leave their things alone : cosa, robar, thing, bag, bolsa
14 Meterse muy hondo|Swim too deep : hondo, nadar, ola, swim, deep, wave
11 Hacerse trencitas|Get braids : trenza, trencita, braid, tatuaje
? Algo que tiene un superhéroe|Something a superhero has
33 Una capa|A cape : capa, cape
24 Poderes|Powers : poder, fuerza, power, strength
17 Una máscara|A mask : mascara, antifaz, mask
14 Un enemigo|An enemy : enemigo, villano, enemy, villain
12 Un traje apretado|A tight suit : traje, mallas, suit, tights, costume
? Algo que cuentas para presumir|Something people brag about
28 Su sueldo|Their salary : sueldo, dinero, salary, money, trabajo
22 Sus hijos|Their kids : hijo, kid, children
19 Sus viajes|Their trips : viaje, trip, travel, vacation
17 Su coche|Their car : coche, car
14 Que conocen a un famoso|Knowing someone famous : famoso, famous, celebrity
? Algo que haces cuando tienes hambre a medianoche|Something you do when you're hungry at midnight
34 Asaltar el refrigerador|Raid the fridge : refrigerador, fridge
23 Comer cereal|Eat cereal : cereal, leche, milk
17 Pedir comida|Order food : pedir, order, delivery, pizza, uber
14 Volver a dormir|Go back to sleep : dormir, sleep
12 Comer parado|Eat standing up : parado, oscuro, standing, dark
? Algo que se regala el Día de las Madres|A Mother's Day gift
37 Flores|Flowers : flor, rosa, flower, rose
18 Una licuadora|A blender : licuadora, plancha, electrodomestico, blender, iron, appliance
17 Una comida|A meal : comida, restaurante, desayuno, meal, restaurant, breakfast, dinner, brunch
15 Chocolates|Chocolates : chocolate, dulce, candy
13 Una tarjeta|A card : tarjeta, carta, card, letter
? Un sonido que despierta a todos|A sound that wakes everybody up
31 La alarma|The alarm : alarma, despertador, alarm, celular
22 Un bebé llorando|A baby crying : bebe, llorar, baby
18 Un gallo|A rooster : gallo, rooster
16 Mamá limpiando con música|Mom cleaning with music : mama, musica, aspiradora, limpiar, music, vacuum
13 Un perro|A dog : perro, ladrido, dog, bark
? Algo que haces al llegar a un hotel|Something you do when you get to a hotel
30 Aventarte a la cama|Jump on the bed : cama, bed, acostar
22 Ver el baño|Check the bathroom : bano, bathroom
18 Pedir la clave del wifi|Ask for the wifi password : wifi, clave, internet, password
16 Guardar los jaboncitos|Take the little soaps : jabon, jaboncito, shampoo, soap, toalla, towel
14 Ir a la alberca|Go to the pool : alberca, piscina, pool
? Algo que todos hacen cuando nadie los ve|Something everyone does when nobody's watching
31 Picarse la nariz|Pick their nose : nariz, moco, nose
23 Bailar|Dance : bailar, dance, cantar, sing
18 Comer del bote|Eat out of the container : comer, bote, dedo, eat, container, food
16 Hablar solos|Talk to themselves : hablar, talk
12 Echarse un gas|Pass gas : gas, pedo, fart
? Algo que se hace en un cumpleaños|Something you do at a birthday party
29 Partir el pastel|Cut the cake : pastel, cake, torta
23 Cantar las mañanitas|Sing happy birthday : cantar, mananita, sing, happy birthday, song
19 Romper la piñata|Break the piñata : pinata
16 Empujar la cara en el pastel|Push their face in the cake : mordida, cara, empujar, face, push, bite
13 Abrir regalos|Open gifts : regalo, gift, present
? Una razón para llegar tarde a clases|A reason for being late to class
37 Me quedé dormido|I overslept : dormido, overslept, alarma, sleep
22 El tráfico|Traffic : trafico, bus, camion, traffic
17 Comprar comida|Getting food : comida, desayuno, food, breakfast, starbucks
13 Platicar con amigos|Talking with friends : amigo, platicar, friend, talk
11 No encontrar el salón|Can't find the room : salon, perder, room, classroom, lost
? Algo que hace la gente para impresionar|Something people do to impress someone
27 Vestirse bien|Dress up : vestir, ropa, dress, clothes, arreglar
23 Mentir|Lie : mentir, inventar, lie
19 Gastar dinero|Spend money : dinero, gastar, invitar, money, spend, pagar, pay
17 Cocinar|Cook : cocinar, cook
14 Hacer ejercicio|Work out : ejercicio, gym, musculo, exercise, work out, muscle
? Algo que llevas a un día de campo|Something you take to a picnic
33 Sándwiches|Sandwiches : sandwich, torta, comida, food
23 Una cobija|A blanket : cobija, manta, mantel, blanket
18 Fruta|Fruit : fruta, sandia, fruit, watermelon
14 Repelente|Bug spray : repelente, mosquito, bug, spray
12 Una pelota|A ball : pelota, balon, ball, frisbee
? Algo que se rompe y duele en el alma|Something that hurts your soul when it breaks
34 La pantalla del celular|Your phone screen : celular, pantalla, phone, screen
24 El corazón|Your heart : corazon, heart, relacion
17 La taza favorita|Your favorite mug : taza, vaso, mug, cup
14 Los lentes|Your glasses : lente, glasses
11 La chancla|Your sandal : chancla, zapato, sandal, shoe
? Algo que haces si ves una araña|Something you do if you see a spider
35 Gritar|Scream : gritar, scream, yell
24 Matarla|Kill it : matar, pisar, kill, step, chancla, shoe
18 Correr|Run : correr, run, huir
13 Llamar a alguien|Call someone : llamar, papa, call, dad
10 Sacarla al jardín|Take it outside : sacar, afuera, jardin, outside
? Algo que dice un doctor|Something a doctor says
28 “Abra la boca”|“Open your mouth” : boca, abra, open, mouth
22 “¿Qué le duele?”|“Where does it hurt?” : duele, dolor, hurt, pain
19 “Tiene que bajar de peso”|“You need to lose weight” : peso, dieta, weight, diet
17 “Respire hondo”|“Take a deep breath” : respire, respirar, breath, breathe
14 “Tome esto cada ocho horas”|“Take this every eight hours” : hora, tome, hour, pastilla, medicine, pill
? Algo que hay en un parque de diversiones|Something at an amusement park
35 Montaña rusa|Roller coaster : montana, rusa, roller, coaster
21 Filas largas|Long lines : fila, cola, line
17 Algodón de azúcar|Cotton candy : algodon, dulce, cotton, candy
15 Rueda de la fortuna|Ferris wheel : rueda, fortuna, ferris, wheel
12 Niños llorando|Crying kids : nino, llorar, kid, cry
? Algo que la gente dice y no cumple|Something people say but never do
32 “Mañana hago ejercicio”|“I'll work out tomorrow” : ejercicio, gym, dieta, exercise, diet, work out
24 “Hay que vernos pronto”|“We should hang out soon” : vernos, ver, hang, soon, see
19 “Te pago el viernes”|“I'll pay you Friday” : pago, pagar, viernes, pay, friday
14 “Ya no voy a tomar”|“I'm never drinking again” : tomar, drinking, drink
11 “Cinco minutos y me levanto”|“Five more minutes” : minuto, levanto, minute
? Algo que un gato y tu ex tienen en común|Something a cat and your ex have in common
31 Te ignoran|They ignore you : ignorar, ignoran, ignore
24 Vuelven cuando tienen hambre|They come back when hungry : vuelven, hambre, regresan, hungry, back, food
19 Son fríos|They're cold : frio, cold
15 Arañan|They scratch : aranar, aranan, scratch
11 Duermen todo el día|They sleep all day : dormir, sleep, flojo, lazy
? Algo que se usa en el frío|Something you wear when it's cold
33 Una chamarra|A jacket : chamarra, abrigo, chaqueta, sueter, jacket, coat, sweater
22 Guantes|Gloves : guante, glove
18 Un gorro|A hat : gorro, hat, beanie
15 Una bufanda|A scarf : bufanda, scarf
12 Calcetines dobles|Two pairs of socks : calcetin, sock, bota, boot
? Un ingrediente de una hamburguesa|Something on a burger
31 Carne|Meat : carne, meat, beef, patty
24 Queso|Cheese : queso, cheese
17 Lechuga|Lettuce : lechuga, lettuce
15 Tomate|Tomato : tomate, jitomate, tomato, ketchup, catsup
12 Tocino|Bacon : tocino, bacon
? Algo que hay en el cajón de la cocina que nadie usa|Something in the junk drawer
30 Pilas viejas|Old batteries : pila, bateria, battery
23 Ligas y clips|Rubber bands and clips : liga, clip, rubber, band
18 Menús de comida|Takeout menus : menu, papel, paper
16 Llaves de no sé qué|Mystery keys : llave, key
13 Sobres de salsa|Sauce packets : sobre, salsa, sauce, packet, ketchup
? Algo que haces cuando te quedas sin batería|Something you do when your phone dies
33 Buscar un cargador|Look for a charger : cargador, cargar, charger, charge
22 Entrar en pánico|Panic : panico, gritar, panic, llorar
18 Pedir un celular prestado|Borrow a phone : prestado, borrow
15 Hablar con la gente|Talk to people : hablar, gente, talk, people
12 Dormir|Sleep : dormir, sleep
? Algo que hace un copiloto|Something the passenger does in a car
31 Poner la música|Choose the music : musica, cancion, music, dj
23 Dormirse|Fall asleep : dormir, sleep
19 Dar direcciones|Give directions : direccion, mapa, gps, direction, map
15 Frenar con el pie|Hit an invisible brake : frenar, freno, pie, brake, foot
12 Comer|Eat : comer, eat, snack
? Algo que pasa en toda reunión de Zoom|Something that happens in every video call
36 Alguien está en silencio|Someone is on mute : silencio, mute, microfono, mic
22 Se va el internet|The internet fails : internet, wifi, congela, freeze, lag
17 Se oye un perro|A dog barks : perro, dog, bark, nino, kid
14 Apagan la cámara|Cameras go off : camara, camera
11 Alguien está en pijama|Someone's in pajamas : pijama, pajama, pants
? Un personaje que da miedo a los niños latinos|A character that scares Latino kids
35 La Llorona|La Llorona : llorona
26 El Coco|El Coco : coco, cucuy, cuco
16 El Chupacabras|The Chupacabra : chupacabra
13 Un payaso|A clown : payaso, clown
10 La vecina|The neighbor : vecina, vecino, neighbor, bruja, witch
`;
export const BANK = TEXT.trim().split(/\n(?=\?)/).map((block, id) => { const [q, ...rows] = block.split("\n"); return { id, q: q.slice(2), a: rows.map((r) => { const m = /^(\d+) (.+?)(?: : (.*))?$/.exec(r); return { p: +m[1], t: m[2], k: [...m[2].split("|"), ...(m[3] ? m[3].split(",").map((x) => x.trim()) : [])] }; }) }; });
