// Everything that can turn up in a garage. "emoji|español|english; value español|english; value español|english": each thing has several possible truths,
// so the same thing can be a treasure one night and junk the next.
const parse = (cat, text) => text.trim().split("\n").map((l, i) => { const [head, ...outs] = l.split(";"), [e, es, en] = head.split("|"); return { id: cat + i, cat, e: e.trim(), n: `${es.trim()}|${en.trim()}`, o: outs.map((x) => { const m = /^\s*(-?\d+) (.+)$/.exec(x); return { v: +m[1], t: m[2].trim() }; }) }; });
export const CATS = ["cuba", "movie", "home", "sport", "music", "odd"], ICON = { cuba: "🌴", movie: "🎬", home: "👵", sport: "⚽", music: "🎵", odd: "👽", box: "📦" };
const ITEMS = [
  ...parse("cuba", `
🚗|Un Chevy del 57|A 1957 Chevy; 900 ¡Prende a la primera!|It starts on the first try!; 260 El motor es de lavadora rusa|The engine is from a Russian washing machine
☕|Una cafetera de abuela|Grandma's coffee maker; 180 Hace el mejor café de La Habana|Makes the best coffee in Havana; 15 Le falta la tapa. Y el fondo.|It's missing the lid. And the bottom.
🎲|Un dominó de marfil|An ivory domino set; 320 Perteneció al campeón de la Calle Ocho|It belonged to the Calle Ocho champion; 20 Falta el doble nueve|The double nine is missing
🚬|Una caja de habanos|A box of Cuban cigars; 450 Auténticos y sin abrir|Real ones, never opened; 10 Son de chocolate|They're made of chocolate
👔|Una guayabera blanca|A white guayabera; 160 La usó un cantante famoso|A famous singer wore it; 25 Tiene mancha de mojo|It has a mojo stain
🛶|Una balsa con motor|A raft with an engine; 380 Un museo la quiere|A museum wants it; 40 Ya hizo un viaje y no quiere otro|It made one trip and won't make another
🐖|Una caja china para el lechón|A roasting box for the pig; 240 Con cien Nochebuenas de sabor|A hundred Christmas Eves of flavor; 30 Adentro vive un gato|A cat lives inside
🥃|Una botella de ron de 1950|A bottle of rum from 1950; 500 Los coleccionistas lloran de emoción|Collectors are crying with joy; 5 El tío se la tomó y le echó té|Your uncle drank it and put tea in it
🎩|Un sombrero de guajiro|A farmer's straw hat; 90 Hecho a mano en Pinar del Río|Handmade in Pinar del Río; 10 Hecho en China|Made in China
📻|Un radio ruso|A Russian radio; 170 Todavía agarra Radio Reloj|It still picks up Radio Reloj; 20 Solo agarra ruido y un espía|It only picks up noise and one spy
🚲|Una bicicleta china|A Chinese bicycle; 130 Aguanta a cinco personas|It carries five people; 15 No tiene frenos. Nunca tuvo.|It has no brakes. It never did.
🥭|Una mata de mango|A mango tree; 210 Da mangos todo el año|Gives mangos all year; 20 Los vecinos ya se los llevaron|The neighbors already took them
⚾|Una pelota firmada por un pelotero cubano|A ball signed by a Cuban baseball star; 420 La firma es real|The signature is real; 10 La firmó el vecino|The neighbor signed it
💃|Un traje de Tropicana|A Tropicana show costume; 280 Con todas sus plumas|With all its feathers; 35 Una gallina quiere sus plumas de vuelta|A chicken wants its feathers back
🧊|Un ventilador hecho con un motor viejo|A fan made from an old engine; 110 Refresca toda la cuadra|It cools the whole block; 10 Casi despega|It almost took off
📸|Una foto del Malecón de 1940|A photo of the Malecón from 1940; 230 El fotógrafo era famoso|The photographer was famous; 15 Se ve un dedo y nada más|All you see is a finger
🏠|Las llaves de una casa en Varadero|The keys to a house in Varadero; 1100 ¡La casa existe y es tuya!|The house exists and it's yours!; 5 Son de un casillero|They open a gym locker
🍚|Una olla arrocera Reina|A legendary rice cooker; 120 Arroz perfecto desde 2005|Perfect rice since 2005; 15 El arroz sigue adentro. Desde 2005.|The rice is still inside. Since 2005.
🎰|Un billete de la bolita|An old lottery slip; 600 ¡Salió el número!|The number came up!; 0 Soñaste con el número equivocado|You dreamed the wrong number
🧳|Una maleta lista para el viaje|A suitcase ready for the trip; 190 Llena de regalos para la familia|Full of gifts for the family; 25 Cuarenta libras de jabón|Forty pounds of soap`),
  ...parse("movie", `
🚪|La puerta del Titanic|The door from Titanic; 750 Y sí, cabían los dos|And yes, they both fit; 20 Es de un baño|It's from a bathroom
💍|Un anillo que te hace invisible|A ring that makes you invisible; 650 ¡Funciona! ¿Dónde estás?|It works! Where are you?; 5 Te pone el dedo verde|It turns your finger green
🦈|La mandíbula de un tiburón de película|The jaw of a movie shark; 340 Salió en la película|It was in the movie; 30 Es de plástico y le falta un diente|It's plastic and missing a tooth
🧤|Un guante con seis piedras de colores|A glove with six colored stones; 580 Chasqueas y desaparece la mitad de tus deudas|Snap and half your debts disappear; 15 Las piedras son caramelos|The stones are candy
🚘|Un carro que viaja en el tiempo|A car that travels through time; 950 ¡Ya volviste antes de irte!|You're back before you left!; 120 Solo viaja al lunes|It only travels to Monday
🪄|Una varita mágica|A magic wand; 260 Levanta cosas (casi siempre)|It lifts things (mostly); 5 Es un palito chino|It's a chopstick
🏐|Una pelota con cara|A volleyball with a face; 310 Es muy buen amigo|He's a very good friend; 20 Se la llevó el mar otra vez|The sea took it again
🥋|El cinturón negro de un maestro|A master's black belt; 200 Encerar, pulir y cobrar|Wax on, wax off, get paid; 20 Era para sostener el pantalón|It just held his pants up
🍫|Una caja de chocolates de una banca|A box of chocolates from a bench; 90 Nunca sabes cuál te va a tocar|You never know what you'll get; 10 Ya les dieron una mordida a todos|Someone bit every single one
🤠|Un vaquero de juguete|A toy cowboy; 370 Edición original, con nombre en la bota|Original edition, name on the boot; 25 Se mueve cuando no lo miras|It moves when you're not looking
🗡️|Una espada de luz|A laser sword; 430 Hace el ruido y todo|It even makes the sound; 15 Es una linterna con celofán|It's a flashlight with cellophane
🐎|La cabeza de caballo del padrino|The godfather's horse head; 240 Una oferta que no puedes rechazar|An offer you can't refuse; 10 Es una piñata|It's a piñata
👠|Unos zapatos rojos brillantes|Sparkly red shoes; 390 Tacón, tacón, y ya estás en casa|Click, click, and you're home; 15 Solo hay uno|There's only one
🏆|Una estatuilla dorada|A little golden statue; 700 ¡Es un premio de verdad!|It's a real award!; 25 “Mejor tía 2009”|“Best aunt 2009”
🎭|Una máscara de luchador|A wrestler's mask; 270 El Santo la aprobaría|A true legend wore it; 20 Huele a derrota|It smells like defeat
🦟|Un mosquito dentro de una piedra|A mosquito inside a stone; 520 Los científicos están muy nerviosos|The scientists are very nervous; 10 Es una mosca de ayer|It's a fly from yesterday
🕷️|El traje de un héroe araña|A spider hero's suit; 330 Todavía trepa paredes|It still climbs walls; 25 Es talla de niño|It's a kid's size
🧊|Una princesa de hielo de cartón|A cardboard ice princess; 80 Los niños pagan lo que sea|Kids will pay anything; 5 Canta y no hay cómo apagarla|It sings and you can't turn it off
🍿|La primera máquina de palomitas|The first popcorn machine; 220 De un cine de 1920|From a 1920 movie theater; 30 Solo quema|It only burns them
🎬|El guion perdido de una secuela|The lost script of a sequel; 480 ¡Hollywood lo quiere ya!|Hollywood wants it now!; 5 Son 90 páginas de “bla bla bla”|It's 90 pages of “blah blah blah”`),
  ...parse("home", `
🛋️|Un sofá con forro de plástico|A couch with a plastic cover; 260 Nuevo desde 1978|Brand new since 1978; 30 La tía sigue pegada|Your aunt is still stuck to it
🍪|Una lata de galletas danesas|A tin of Danish cookies; 300 Adentro hay dinero escondido|There's money hidden inside; 5 Hilos y agujas, como siempre|Needles and thread, as always
🩴|La chancla de la abuela|Grandma's chancla; 350 Nunca falló un tiro|It never missed a shot; 15 Ya perdió puntería|It lost its aim
👗|Un vestido de quinceañera|A quinceañera dress; 280 Con luces y cola de tres metros|With lights and a ten-foot train; 40 No cabe por la puerta|It doesn't fit through the door
🫙|Vaporub del grande|A giant jar of Vicks; 100 Cura hasta el mal de amores|It even cures heartbreak; 10 Está vacío, pero huele|It's empty, but it smells
🕯️|Un santo con velas|A saint with candles; 190 Hace milagros los martes|Miracles every Tuesday; 15 Es un superhéroe con túnica|It's a superhero in a robe
🍲|Una olla de presión|A pressure cooker; 130 Frijoles en veinte minutos|Beans in twenty minutes; 10 Hace ruidos de amenaza|It makes threatening noises
🪑|Sillas plásticas blancas|White plastic chairs; 110 Han visto todas las fiestas|They've been to every party; 15 Una siempre se rompe con el tío|One always breaks under your uncle
🦜|Un perico que habla|A talking parrot; 270 Sabe todos los chismes del barrio|Knows all the neighborhood gossip; 30 Solo dice malas palabras|It only knows bad words
🖼️|La Última Cena en terciopelo|The Last Supper on velvet; 210 Pieza única de los setenta|A one-of-a-kind seventies piece; 20 Hay trece y un perro|There are thirteen of them and a dog
📼|Un video de boda de los noventa|A nineties wedding video; 230 ¡Sale un famoso bailando!|A celebrity is dancing in it!; 5 Grabaron una telenovela encima|Someone taped a soap opera over it
🧸|Un oso de peluche gigante|A giant teddy bear; 90 Los niños lo adoran|Kids love it; 10 Tiene ojos que te siguen|Its eyes follow you
⏰|Un reloj de pared con pajarito|A cuckoo clock; 340 Hecho en 1890|Made in 1890; 20 Canta a las tres de la mañana|It sings at three in the morning
🪞|Un espejo antiguo|An antique mirror; 390 Era de un palacio|It came from a palace; 10 Te hace ver diez años mayor|It adds ten years to your face
🍽️|La vajilla que nadie puede usar|The dishes nobody may use; 360 Sin un solo rasguño|Not a single scratch; 20 Alguien la usó. Hay luto.|Somebody used them. The family is in mourning.
🔑|Una caja fuerte|A safe; 800 ¡Llena de joyas!|Full of jewels!; 15 Adentro está la combinación|The combination is inside
📚|Una enciclopedia completa|A complete encyclopedia; 140 Primera edición|First edition; 10 Dice que Plutón es planeta|It says Pluto is a planet
💍|El anillo de la bisabuela|Great-grandma's ring; 620 Es un diamante de verdad|It's a real diamond; 10 Salió en un cereal|It came in a cereal box
🧵|Una máquina de coser antigua|An antique sewing machine; 290 Todavía cose perfecto|It still sews perfectly; 25 Es una mesa, en realidad|It's really just a table
🪅|Una piñata sin romper|An unbroken piñata; 120 Llena de dulces caros|Full of fancy candy; 5 Llena de verduras|Full of vegetables`),
  ...parse("sport", `
👕|Una camiseta firmada por Messi|A shirt signed by Messi; 850 ¡La firma es de verdad!|The signature is real!; 10 Dice “Messy”|It says “Messy”
🥊|Los guantes de un campeón|A champion's boxing gloves; 460 Ganaron tres títulos|They won three titles; 20 Los dos son izquierdos|They're both left hands
⚽|El balón de una final del mundo|The ball from a World Cup final; 720 Entró en el minuto 118|It went in at minute 118; 15 Lo mordió un perro|A dog bit it
🏀|Tenis de un basquetbolista famoso|A famous basketball player's shoes; 540 Talla 48 y nuevos|Size 14 and brand new; 25 Son “Naik”|They're “Nyke”
📒|Un álbum del Mundial|A World Cup sticker album; 380 ¡Está completo!|It's complete!; 20 Tiene cuarenta veces la misma estampa|It has the same sticker forty times
🏓|Una mesa de ping pong|A ping pong table; 170 Profesional|Professional; 20 Alguien la usó para planchar|Someone ironed on it
🎣|La caña de pescar del abuelo|Grandpa's fishing rod; 150 Pescó un marlín enorme|It caught a giant marlin; 10 Pescó una bota|It caught a boot
🛹|Una patineta de los ochenta|An eighties skateboard; 210 Edición limitada|Limited edition; 15 Tiene tres ruedas|It has three wheels
🏋️|Un gimnasio en casa|A home gym; 260 Nunca se usó|It was never used; 40 Se usó de perchero|It was used as a coat rack
🥇|Una medalla olímpica|An Olympic medal; 780 ¡Oro de verdad!|Real gold!; 15 Adentro tiene chocolate|There's chocolate inside
🎾|La raqueta de una leyenda|A tennis legend's racket; 330 Ganó un torneo enorme|It won a huge tournament; 10 Es para matar mosquitos|It's for killing mosquitoes
🚴|Una bicicleta de carreras|A racing bike; 410 Ganó una etapa en Colombia|It won a stage in Colombia; 35 El asiento se perdió|The seat got lost
🏈|Un anillo de campeonato|A championship ring; 690 Con cien diamantes|With a hundred diamonds; 20 Del campeonato de boliche|From a bowling championship
🎱|Una mesa de billar|A pool table; 350 De una película famosa|From a famous movie; 45 Está de lado. Siempre.|It leans. Always.
🥅|La red de un gol histórico|The net from a historic goal; 290 Un estadio la busca|A stadium is looking for it; 10 Es para pescar|It's a fishing net
🏎️|Un casco de piloto|A race driver's helmet; 480 Ganó en Mónaco|It won in Monaco; 15 Es una olla pintada|It's a painted pot
🤿|Un traje de buzo antiguo|An old diving suit; 370 Buscó tesoros en el Caribe|It hunted treasure in the Caribbean; 30 Hay un pulpo adentro|There's an octopus inside
🎳|Una bola de boliche transparente|A see-through bowling ball; 120 Con una rosa adentro|With a rose inside; 10 Con un dedo adentro (de goma)|With a finger inside (rubber)
🐓|Un gallo campeón de carreras|A rooster that wins races; 180 Más rápido que el bus|Faster than the bus; 15 Se perdió al salir|It got lost at the start
🧢|Una gorra de los Industriales|A Havana baseball cap; 200 De la temporada perfecta|From the perfect season; 15 Se encogió. Le queda al gato.|It shrank. It fits the cat.`),
  ...parse("music", `
🎤|El micrófono de una reina de la salsa|A salsa queen's microphone; 670 ¡AZÚCAR! ¡Es auténtico!|¡AZÚCAR! It's the real one!; 25 Es de karaoke|It's from a karaoke bar
🎸|Una guitarra eléctrica firmada|A signed electric guitar; 560 La firmó una leyenda|Signed by a legend; 20 La firmó Kevin|Signed by Kevin
🥁|Unos bongós de un conjunto famoso|Bongos from a famous band; 310 Sonaron en todo el mundo|They played all over the world; 20 Son dos cubetas|They're two buckets
🎺|Una trompeta de mariachi|A mariachi trumpet; 250 Hace llorar a cualquiera|It makes anyone cry; 15 Hace llorar, pero por lo mal que suena|It makes you cry, because of the sound
💿|Un disco de platino|A platinum record; 640 De verdad vendió un millón|It really sold a million; 10 Es un plato|It's a dinner plate
🪇|Unas maracas de oro|Golden maracas; 430 ¡Son de oro!|They're gold!; 10 Son de huevo Kinder|They're plastic eggs with rice
🎹|Un piano de cola|A grand piano; 800 Afinado y precioso|In tune and beautiful; 60 Le faltan las teclas negras|It has no black keys
🪗|Un acordeón de vallenato|A vallenato accordion; 320 Ganó un festival|It won a festival; 25 Tose|It coughs
🕶️|Las gafas de un reguetonero|A reggaeton star's sunglasses; 280 Las usó en el video|He wore them in the video; 15 Son de la gasolinera|They're from a gas station
📀|La primera mezcla de un DJ famoso|A famous DJ's first mixtape; 360 Nadie la ha oído nunca|Nobody has ever heard it; 5 Es él pidiendo una pizza|It's him ordering a pizza
🎻|Un violín muy viejo|A very old violin; 900 ¡De 1720!|From 1720!; 25 De 2020|From 2020
📯|Un tocadiscos de cuerda|A wind-up record player; 390 Suena como en 1920|It sounds like 1920; 20 Solo toca “Despacito”|It only plays “Despacito”
🔊|Una bocina de fiesta de barrio|A block party speaker; 240 Se oye en tres municipios|You can hear it three towns away; 15 El vecino la mató|The neighbor killed it
👖|Los pantalones de un rey del rock|A rock king's pants; 410 Con brillos originales|With the original sparkles; 20 Se rompieron en la peor parte|They ripped in the worst place
🎷|Un saxofón de jazz|A jazz saxophone; 350 Tocó en La Habana y Nueva York|It played Havana and New York; 20 Tiene una rana adentro|There's a frog inside
💃|Los zapatos de una bailaora|A flamenco dancer's shoes; 170 Han roto diez pisos|They've broken ten floors; 10 Los dos son del mismo pie|Both are for the same foot
📱|El celular viejo de un cantante|A singer's old phone; 510 Con canciones que nadie conoce|Full of songs nobody has heard; 10 Lleno de fotos de su almuerzo|Full of photos of his lunch
🪘|Una conga hecha a mano|A handmade conga; 230 De un maestro de Matanzas|By a master from Matanzas; 20 Es un barril de aceitunas|It's an olive barrel
🧥|La chaqueta del rey del pop|The king of pop's jacket; 620 Camina sola hacia atrás|It moonwalks by itself; 25 Le falta un guante y una manga|It's missing a glove and a sleeve
📖|Un cuaderno con letras de canciones|A notebook of song lyrics; 300 Hay tres éxitos sin grabar|Three hits nobody recorded; 5 Todo rima con “corazón”|Everything rhymes with “heart”`),
  ...parse("odd", `
🛸|Un pedazo de nave espacial|A piece of a spaceship; 740 El gobierno acaba de llamar|The government just called; 15 Es un microondas|It's a microwave
🗿|Una cabeza de piedra|A stone head; 420 Tiene mil años|It's a thousand years old; 20 Es de un minigolf|It's from a mini golf
🦴|Un hueso de dinosaurio|A dinosaur bone; 610 ¡Setenta millones de años!|Seventy million years old!; 10 Era del almuerzo|It was from lunch
🤖|Un robot casero|A homemade robot; 330 Lava los platos|It does the dishes; 25 Quiere que lo votes para presidente|It wants you to vote for it
🔮|Una bola de cristal|A crystal ball; 260 Predijo este garaje|It predicted this garage; 15 Es una pecera al revés|It's an upside-down fishbowl
🧞|Una lámpara mágica|A magic lamp; 560 Queda un deseo|There's one wish left; 10 El genio renunció|The genie quit
🥇|Un lingote de oro|A gold bar; 980 ¡Oro puro!|Solid gold!; 10 Es queso|It's cheese
🗺️|Un mapa del tesoro|A treasure map; 440 ¡La X está en tu patio!|The X is in your yard!; 5 Lleva a un Walmart|It leads to a Walmart
♟️|Un juego de mesa de 1935|A board game from 1935; 370 Primera edición|First edition; 10 La familia no se habla desde entonces|The family hasn't spoken since
👑|La corona de una reina|A queen's crown; 830 Inglaterra quiere hablar contigo|England would like a word; 10 Es de una hamburguesería|It's from a burger place
🧪|Una fórmula secreta|A secret formula; 490 ¡Es la del refresco!|It's the soda recipe!; 5 Es la receta del agua|It's the recipe for water
🎨|Un cuadro muy raro|A very strange painting; 860 Es de un maestro famoso|It's by a famous master; 15 Lo pintó un chivo|A goat painted it
💾|Una computadora de los ochenta|An eighties computer; 510 Con criptomonedas adentro|With cryptocurrency inside; 15 Con un virus de los ochenta|With an eighties virus
🪙|Una moneda pirata|A pirate coin; 340 Plata española de verdad|Real Spanish silver; 5 Del casino|From a casino
🦶|Una huella de Pie Grande|A Bigfoot footprint; 230 Los turistas pagan por verla|Tourists pay to see it; 10 Es del tío Ramón|It's Uncle Ramón's
🎃|Una calabaza con cara de presidente|A pumpkin that looks like a president; 150 Se hizo viral|It went viral; 5 Se está pudriendo|It's going bad
📦|Un paquete que nunca llegó|A package that never arrived; 220 ¡Era una consola nueva!|It was a brand new console!; 10 Era un cable|It was a cable
🧦|Todos los calcetines perdidos|All the lost socks; 60 ¡Hay pares!|There are pairs!; 5 Ninguno combina|None of them match
🚀|Un boleto a la Luna|A ticket to the Moon; 570 Solo de ida, pero vale|One way, but it's valid; 10 Para ver la Luna. Desde aquí.|To look at the Moon. From here.
🪦|Una lápida con tu nombre|A gravestone with your name; 130 Alguien paga por no verla|Someone pays not to see it; 10 Está mal escrito|It's spelled wrong`),
];
// What waits inside the closed boxes when it is not one of the things above.
export const BOXES = parse("box", `
🐐|Un chivo|A goat; -80 Se comió tus recibos|It ate your receipts
🦝|Una familia de mapaches|A family of raccoons; -120 Ahora viven contigo|They live with you now
🐝|Un panal|A beehive; -90 ¡Corran!|Run!
🧾|Impuestos sin pagar|Unpaid taxes; -200 Ahora son tuyos|They're yours now
👵|La suegra|The mother-in-law; -150 “¿Y esta casa tan sucia?”|“Why is this house so dirty?”
💔|Cartas de amor de tu ex|Love letters from your ex; -60 Con faltas de ortografía|With spelling mistakes
🐀|Ratas con maletas|Rats with suitcases; -70 Pensaban irse, pero les gustas|They were leaving, but they like you
🤡|Un payaso dormido|A sleeping clown; -100 Ya despertó|He just woke up
🧨|Fuegos artificiales mojados|Wet fireworks; -40 Bueno, casi mojados. ¡BUM!|Well, almost wet. BOOM!
👻|Un fantasma que cobra renta|A ghost who charges rent; -110 Quiere tres meses por adelantado|He wants three months up front
🥚|Huevos de 1998|Eggs from 1998; -50 Nadie respire|Nobody breathe
🚓|Una multa vieja|An old parking ticket; -130 Con intereses|With interest
💵|Un fajo de billetes|A stack of cash; 500 ¡Billetes de verdad!|Real bills!
💎|Un diamante enorme|A huge diamond; 1000 ¡Brilla de verdad!|It really shines!
⌚|Un reloj suizo|A Swiss watch; 650 Todavía da la hora|It still tells the time
🎟️|Un boleto de lotería|A lottery ticket; 800 ¡TIENE EL NÚMERO!|IT'S THE NUMBER!
🏺|Un jarrón muy antiguo|A very old vase; 700 ¡No lo toquen!|Nobody touch it!
🪙|Una olla de monedas|A pot of coins; 400 El arcoíris no mentía|The rainbow was right
🃏|Una carta coleccionable|A rare trading card; 750 ¡La que todos buscan!|The one everybody wants!
🐶|Un perrito|A puppy; 300 Vale más que todo el garaje|Worth more than the whole garage
📰|Periódicos viejos|Old newspapers; 10 Todos de deportes|All sports pages
🧻|Papel de baño de 2020|Toilet paper from 2020; 90 Alguien estaba preparado|Someone was prepared
🪨|Una piedra|A rock; 1 Es una buena piedra|It's a good rock
🔌|Cables que nadie sabe de qué son|Cables nobody recognizes; 5 Pero no los tires|But don't throw them away`);
export const ALL = ITEMS, thing = (id) => LOOKUP[id]; const LOOKUP = Object.fromEntries([...ITEMS, ...BOXES].map((x) => [x.id, x]));
export const LABELS = "NO ABRIR|DO NOT OPEN;FRÁGIL|FRAGILE;COSAS DE MI EX|MY EX'S STUFF;NAVIDAD|CHRISTMAS;¿QUÉ ES ESTO?|WHAT IS THIS?;PROPIEDAD DE ABUELA|GRANDMA'S PROPERTY;SECRETO|SECRET;CUIDADO: MUERDE|CAREFUL: IT BITES;COCINA (CREO)|KITCHEN (I THINK);MUY VALIOSO, EN SERIO|VERY VALUABLE, REALLY;NO ES DROGA|TOTALLY LEGAL;PARA TIRAR|TO THROW AWAY;HERENCIA|INHERITANCE;ESTE LADO ABAJO|THIS SIDE DOWN;SE MUEVE|IT MOVES;NO LE DIGAS A MAMÁ|DON'T TELL MOM".replace("NO ES DROGA|TOTALLY LEGAL", "TODO LEGAL|TOTALLY LEGAL").split(";");
// Who left the garage behind: what they liked, who they were, and what they said.
export const OWNERS = [
  ["cuba", "👵🏽", "Abuela Caridad|Grandma Caridad", "Se mudó de Hialeah y no quiso cargar nada.|She moved out of Hialeah and refused to carry anything."], ["cuba", "🧔🏽", "Yuniesky el mecánico|Yuniesky the mechanic", "Lo arregla todo con alambre.|He fixes everything with wire."], ["cuba", "👴🏽", "El rey del dominó|The domino king", "Perdió el garaje en una partida.|He lost this garage in a game."], ["cuba", "🧑🏽‍🌾", "Un guajiro millonario|A millionaire farmer", "Nadie sabe de dónde sacó el dinero.|Nobody knows where the money came from."],
  ["movie", "🎥", "Un director de Hollywood|A Hollywood director", "Se fue corriendo en medio de una escena.|He ran away in the middle of a scene."], ["movie", "🦸", "Un superhéroe jubilado|A retired superhero", "Dice que ya le duele la rodilla.|He says his knee hurts now."], ["movie", "🍿", "El fan número uno|The number one fan", "Vio la misma película 300 veces.|He saw the same movie 300 times."], ["movie", "🧙", "Un mago que falló|A failed wizard", "Desapareció. Literalmente.|He disappeared. Literally."],
  ["home", "👩🏽‍🦳", "La tía Lupe|Aunt Lupe", "Guarda todo “por si acaso”.|She keeps everything “just in case”."], ["home", "💒", "Unos recién divorciados|A couple who just got divorced", "Nadie quiso quedarse con nada.|Neither of them wanted any of it."], ["home", "🕵🏽", "La vecina chismosa|The nosy neighbor", "Aquí hay secretos de toda la cuadra.|The whole block's secrets are in here."], ["home", "👨‍👩‍👧‍👦", "Una familia de quince|A family of fifteen", "Creemos que alguien se quedó adentro.|We think one of them is still inside."],
  ["sport", "🥊", "Un boxeador retirado|A retired boxer", "Ganó mucho y se le olvidó todo.|He won a lot and forgot all of it."], ["sport", "📣", "Un narrador de futbol|A soccer announcer", "Se quedó sin voz: ¡GOOOOL!|He lost his voice: GOOOOAL!"], ["sport", "🏋🏽", "El primo del gimnasio|The gym cousin", "Empezó en enero. Terminó en enero.|He started in January. He quit in January."], ["sport", "🎩", "Un apostador|A gambler", "Apostó el garaje. Ya ven.|He bet the garage. You can guess the rest."],
  ["music", "🕺🏽", "Un salsero famoso|A famous salsa singer", "Bailó hasta el último día.|He danced until the last day."], ["music", "😎", "Un reguetonero sin éxito|A failed reggaeton star", "Su único fan era su mamá.|His only fan was his mom."], ["music", "🎻", "Un mariachi con insomnio|A mariachi who can't sleep", "Los vecinos pagaron la mudanza.|The neighbors paid for the move."], ["music", "🎧", "DJ Papaya|DJ Papaya", "Lo echaron de tres bodas.|He got kicked out of three weddings."],
  ["odd", "👽", "Alguien que no es de aquí|Someone who isn't from here", "Pagó la renta con piedras brillantes.|They paid the rent with shiny rocks."], ["odd", "🧑🏽‍🔬", "Un científico loco|A mad scientist", "No toquen nada verde.|Don't touch anything green."], ["odd", "🏴‍☠️", "El nieto de un pirata|A pirate's grandson", "Todavía busca el barco.|He's still looking for the ship."], ["odd", "🥸", "Un general en apuros|A general in trouble", "Se fue en helicóptero y con prisa.|He left by helicopter, in a hurry."],
];
