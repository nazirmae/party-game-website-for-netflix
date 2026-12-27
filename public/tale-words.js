import { FACTS2 } from "./tale-more.js";
// True facts with one hole. Each line: sentence | truth/other ways to say it | made-up answers, English then Spanish.
const RAW = `
The national animal of Scotland is the ___.|unicorn|sheep,dragon,hedgehog|El animal nacional de Escocia es el ___.|unicornio|borrego,dragón,erizo
A wombat's poop is shaped like ___.|cubes/cube/dice/squares|stars,bananas,donuts|La popó del wombat tiene forma de ___.|cubos/cubo/dados/cuadrados|estrellas,plátanos,donas
In Switzerland it's against the law to have just one ___.|guinea pig|cow,clock,sock|En Suiza es ilegal tener un solo ___.|conejillo de indias/cuyo/cuy|reloj,calcetín,vecino
Bananas are a tiny bit ___.|radioactive|magnetic,poisonous,electric|Los plátanos son un poquito ___.|radiactivos/radioactivos|magnéticos,venenosos,eléctricos
Some of the ashes of the man who invented the Pringles can were buried in a ___.|Pringles can/can of pringles/can|rocket,piano,shoe|Parte de las cenizas del inventor de la lata de Pringles fue enterrada en ___.|una lata de Pringles/lata|un cohete,un piano,un zapato
Cleopatra lived closer in time to the Moon landing than to the building of the ___.|pyramids/pyramid/great pyramid|Colosseum,Great Wall,Big Ben|Cleopatra vivió más cerca de la llegada a la Luna que de la construcción de ___.|las pirámides/pirámide|el Coliseo,la Muralla China,el Big Ben
In 1932 the Australian army went to war against some ___, and lost.|emus/birds|kangaroos,bees,frogs|En 1932 el ejército de Australia le hizo la guerra a unos ___, y perdió.|emúes/emús/pájaros|canguros,sapos,cangrejos
Sea otters often hold ___ while they sleep.|hands/hand/paws|a rock,their breath,a fish|Las nutrias de mar muchas veces duermen agarradas de ___.|las manos/mano/patas|una piedra,la cola,un pez
In summer, the Eiffel Tower ___.|gets taller/grows|changes color,smells bad,closes at noon|En verano, la Torre Eiffel ___.|crece/se hace más alta|cambia de color,huele mal,cierra al mediodía
In the 1830s, ketchup was sold as ___.|medicine|paint,shampoo,glue|En la década de 1830 vendían la salsa de tomate como ___.|medicina/remedio|pintura,champú,pegamento
The first thing ever scanned with a bar code in a store was a pack of ___.|gum/chewing gum|batteries,diapers,cookies|Lo primero que se escaneó con código de barras en una tienda fue un paquete de ___.|chicles/chicle/goma de mascar|pilas,pañales,galletas
The first webcam was made to watch a ___.|coffee pot/coffee machine/coffee|baby,parking lot,hamster|La primera cámara web se hizo para vigilar ___.|una cafetera/café|a un bebé,un estacionamiento,a un hámster
The first passengers of a hot-air balloon were a sheep, a duck and a ___.|rooster/chicken|cat,king,monkey|Los primeros pasajeros de un globo fueron una oveja, un pato y un ___.|gallo/pollo|gato,rey,mono
Until 1920, ___ was an Olympic sport.|tug of war|arm wrestling,hide and seek,kite flying|Hasta 1920, ___ fue deporte olímpico.|jalar la cuerda/tirar de la cuerda/tirar la soga/halar la soga|las vencidas,el escondite,volar papalotes
Ancient Romans used ___ to whiten things, even teeth.|pee/urine|snow,goat milk,ashes of kings|Los antiguos romanos usaban ___ para blanquear cosas, hasta los dientes.|orina/pipí/orines/pis|nieve,leche de cabra,huevo podrido
A blue whale's tongue can weigh as much as an ___.|elephant|airplane,apartment,island|La lengua de una ballena azul puede pesar lo mismo que un ___.|elefante|avión,camión de bomberos,edificio
Dolphins can't hold their breath as long as a ___ can.|sloth|camel,rabbit,giraffe|Los delfines no aguantan la respiración tanto como un ___.|perezoso/oso perezoso|camello,conejo,mono
Butterflies taste things with their ___.|feet/foot/legs|ears,eyes,tail|Las mariposas saborean las cosas con ___.|las patas/patas/pies|las orejas,los ojos,la cola
Under all that fur, a polar bear's skin is ___.|black|pink,blue,striped|Debajo del pelo, la piel del oso polar es ___.|negra/negro|rosada,azul,de rayas
Flamingos aren't born pink. They're born ___.|gray/grey|green,yellow,with spots|Los flamencos no nacen rosados. Nacen ___.|grises/gris|verdes,amarillos,con manchas
When Nintendo started in 1889, it sold ___.|playing cards/cards|umbrellas,rice,kites|Cuando Nintendo empezó en 1889, vendía ___.|cartas/barajas/naipes|paraguas,arroz,papalotes
LEGO makes more ___ a year than any other company in the world.|tires/tyres/wheels|hats,doors,flags|LEGO fabrica más ___ al año que cualquier otra empresa del mundo.|llantas/ruedas/gomas/neumáticos|sombreros,puertas,banderas
Astronauts come back from space a little ___.|taller|hairier,colder,left-handed|Los astronautas vuelven del espacio un poco más ___.|altos/alto|peludos,pálidos,despistados
On Venus, a day lasts longer than a ___.|year|lifetime,movie marathon,century|En Venus, un día dura más que un ___.|año|siglo,matrimonio,mundial de fútbol
Scientists think that on Neptune it rains ___.|diamonds|sand,gold,soup|Los científicos creen que en Neptuno llueven ___.|diamantes|arena caliente,pepitas de oro,ranas
Astronauts say that space smells like ___.|burnt meat/burnt steak/steak/meat/barbecue|old socks,vanilla,wet dog|Los astronautas dicen que el espacio huele a ___.|carne quemada/carne asada/carne/bistec quemado|calcetín viejo,vainilla,perro mojado
In 1971 an astronaut left two ___ on the Moon.|golf balls|sandwiches,love letters,spoons|En 1971 un astronauta dejó dos ___ en la Luna.|pelotas de golf/bolas de golf|sándwiches,cartas de amor,cucharas
Legend says that if the ___ leave the Tower of London, the kingdom will fall.|ravens/crows|ghosts,rats,cooks|Dice la leyenda que si ___ se van de la Torre de Londres, el reino se cae.|los cuervos/cuervos|los fantasmas,las ratas,los cocineros
In Japan, a very popular Christmas dinner is ___.|fried chicken/KFC/chicken|pancakes,whale,pizza with sushi|En Japón, una cena de Navidad muy popular es ___.|pollo frito/KFC/pollo|panqueques,pulpo vivo,pizza con sushi
Finland has a world championship for carrying your ___.|wife|mother-in-law,boss,fridge|En Finlandia hay un campeonato mundial de cargar a tu ___.|esposa/mujer|suegra,jefe,abuelo
Every year in England, people run down a very steep hill chasing a ___.|cheese/wheel of cheese|pig,barrel of beer,shopping cart|Cada año en Inglaterra la gente baja corriendo una loma para atrapar un ___.|queso|puerco,barril de cerveza,carrito de compras
A city in Thailand throws a yearly feast just for its ___.|monkeys/monkey|dentists,elephants with hats,turtles|Una ciudad de Tailandia hace cada año un banquete solo para ___.|los monos/changos|los dentistas,los gatos negros,las tortugas
Hundreds of years ago, many carrots were ___.|purple|square,blue,salty|Hace siglos, muchas zanahorias eran ___.|moradas/púrpuras|cuadradas,azules,saladas
Cows get stressed when you take them away from their ___.|best friend/friend/friends|bell,favorite tree,music|Las vacas se estresan si las separan de su ___.|mejor amiga/mejor amigo/amiga|campana,árbol favorito,televisor
A goat's pupils are shaped like a ___.|rectangle|heart,star,triangle|Las pupilas de una cabra tienen forma de ___.|rectángulo|corazón,estrella,triángulo
To win over a female, some male penguins give her a ___.|rock/stone/pebble|dance class,fish head,feather|Para conquistar a la hembra, algunos pingüinos le regalan ___.|una piedra/piedrita/roca|una cabeza de pescado,una pluma,una almeja
Ants don't have ___.|lungs|a brain,a stomach,knees|Las hormigas no tienen ___.|pulmones|cerebro,estómago,rodillas
An ostrich's eye is bigger than its ___.|brain|heart,foot,egg|El ojo de un avestruz es más grande que su ___.|cerebro|corazón,pata,huevo
A crocodile can't ___.|stick out its tongue/stick its tongue out|sneeze,walk backwards,blink|Un cocodrilo no puede ___.|sacar la lengua|estornudar,caminar hacia atrás,parpadear
For almost 20 years, the honorary mayor of a town in Alaska was a ___.|cat|moose,8-year-old boy,snowman|Por casi 20 años, el alcalde honorario de un pueblo de Alaska fue un ___.|gato|alce,niño de 8 años,muñeco de nieve
To scare its enemies, one lizard shoots ___ out of its eyes.|blood|water,slime,sparks|Para asustar a sus enemigos, una lagartija lanza ___ por los ojos.|sangre|agua,baba,chispas
The microwave oven was invented after a ___ melted in a man's pocket.|chocolate bar/chocolate/candy bar|candle,crayon,cheese stick|El microondas se inventó porque a un hombre se le derritió ___ en el bolsillo.|un chocolate/chocolate|una vela,un crayón,un queso
Play-Doh was first made to clean ___.|wallpaper/walls|teeth,horses,shoes|La plastilina Play-Doh se inventó para limpiar ___.|papel tapiz/paredes/pared|dientes,caballos,zapatos
One of the inventors of the cotton candy machine was a ___.|dentist|firefighter,priest,barber|Uno de los inventores de la máquina de algodón de azúcar era ___.|dentista|bombero,cura,peluquero
Big Ben is really the name of the ___.|bell|king's cat,architect's son,street|Big Ben en realidad es el nombre de ___.|la campana|el gato del rey,el hijo del arquitecto,la calle
Oxford University is older than the ___ Empire.|Aztec|Roman,Egyptian,Persian|La Universidad de Oxford es más vieja que el Imperio ___.|azteca/mexica|romano,egipcio,persa
At cash machines in the Vatican, you can choose the language ___.|Latin|Elvish,sign language,ancient Greek|En los cajeros automáticos del Vaticano puedes elegir el idioma ___.|latín|élfico,arameo,griego antiguo
Koalas have almost the same ___ as people.|fingerprints/fingerprint|teeth,ears,dreams|Los koalas tienen ___ casi iguales a las de la gente.|huellas digitales/huellas dactilares/huellas|orejas,muelas,pesadillas
Everybody is a little taller in the ___.|morning|rain,winter,dark|Todos somos un poquito más altos ___.|en la mañana/por la mañana/mañana|cuando llueve,en invierno,en la playa
One man had the hiccups for 68 ___.|years/year|hours,weeks,birthdays|Un hombre tuvo hipo por 68 ___.|años/año|horas,semanas,lunes seguidos
After Einstein died, somebody stole his ___.|brain|violin,bicycle,moustache|Cuando Einstein murió, alguien se robó su ___.|cerebro|violín,bicicleta,bigote
The story goes that Napoleon was once attacked by hundreds of ___.|rabbits/bunnies|geese,nuns,cats|Cuentan que a Napoleón lo atacaron una vez cientos de ___.|conejos|gansos,monjas,gatos
In 1518, hundreds of people in Strasbourg couldn't stop ___.|dancing|laughing,sneezing,singing|En 1518, cientos de personas en Estrasburgo no podían parar de ___.|bailar|reírse,estornudar,cantar
In 1919, a giant wave of ___ flooded Boston.|molasses/syrup|milk,mashed potatoes,soap|En 1919, una ola gigante de ___ inundó Boston.|melaza/miel|leche,puré de papas,jabón
In 1814, a street in London was flooded by ___.|beer|tea,frogs,perfume|En 1814, una calle de Londres se inundó de ___.|cerveza|té,ranas,perfume
In 1992, a ship lost thousands of ___ in the ocean, and they floated around the world.|rubber ducks/bath toys/toy ducks|coconuts,beach balls,left shoes|En 1992 un barco perdió miles de ___ en el mar, y flotaron por el mundo.|patitos de goma/patitos de hule/patos de goma/patos/juguetes|cocos,pelotas de playa,zapatos izquierdos
Canada keeps a giant emergency supply of ___.|maple syrup/syrup|hockey pucks,snow,pancakes|Canadá guarda una reserva gigante de emergencia de ___.|miel de maple/jarabe de arce/sirope de arce/miel|discos de hockey,nieve,panqueques
The most stolen food in the world is ___.|cheese|bread,avocado,caviar|La comida más robada del mundo es ___.|el queso/queso|el pan,el aguacate,el caviar
Lobsters pee out of their ___.|face/head|claws,tail,belly button|Las langostas hacen pipí por ___.|la cara/cabeza|las pinzas,la cola,el ombligo
Hawaiian pizza was invented in ___.|Canada|Hawaii,Italy,Brazil|La pizza hawaiana se inventó en ___.|Canadá|Hawái,Italia,Brasil
The Caesar salad was invented in ___.|Mexico/Tijuana|Rome,Las Vegas,a hospital|La ensalada César se inventó en ___.|México/Tijuana|Roma,Las Vegas,un hospital
Panama hats really come from ___.|Ecuador|Texas,Italy,Costa Rica|Los sombreros Panamá en realidad vienen de ___.|Ecuador|Texas,Italia,Costa Rica
Barbie has a last name. It's ___.|Roberts|Pink,Johnson,Dollman|Barbie tiene apellido. Es ___.|Roberts|Rosado,Johnson,García
Mickey Mouse was almost called ___ Mouse.|Mortimer|Melvin,Cheesy,Walter|El ratón Mickey casi se llama ___.|Mortimer|Melvin,Quesito,Walter
In his very first game, Super Mario was called ___.|Jumpman/jump man|Mr. Pipe,Luigi Senior,Plumberto|En su primer juego, Super Mario se llamaba ___.|Jumpman/jump man|Señor Tubo,Luigi Primero,Plomerín
In the movie Psycho, the blood was really ___.|chocolate syrup/chocolate|ketchup,wine,beet juice|En la película Psicosis, la sangre en realidad era ___.|jarabe de chocolate/chocolate/sirope de chocolate|salsa de tomate,vino,jugo de remolacha
Olympic gold medals are mostly made of ___.|silver|gold-plated wood,bronze,melted trophies|Las medallas de oro olímpicas están hechas casi todas de ___.|plata|bronce,madera pintada,llaves derretidas
The first basketball hoop was a basket for ___.|peaches/peach/fruit|laundry,a dog,eggs|El primer aro de baloncesto era una canasta de ___.|duraznos/melocotones/fruta|ropa sucia,pan,huevos
The smallest bird in the world lives in ___.|Cuba|Iceland,Japan,Egypt|El pájaro más pequeño del mundo vive en ___.|Cuba|Islandia,Japón,Egipto`;
const make = (q, a, d) => ({ q, a: a.split("/")[0], also: a.split("/"), d: d.split(",") });
const rows = (RAW.trim() + "\n" + FACTS2.trim()).split("\n").map((l) => l.split("|"));
export const FACTS = { en: rows.map((r, id) => ({ id, ...make(r[0], r[1], r[2]) })), es: rows.map((r, id) => ({ id, ...make(r[3], r[4], r[5]) })) };
