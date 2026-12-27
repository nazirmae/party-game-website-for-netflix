// The second, much bigger box of questions. One line each: Spanish # English (# shared emoji). After | come the answers bots know, or the choices.
const rows = (s) => s.trim().split("\n").map((l) => l.split(" # "));
const cut = (s) => { const [q, ...a] = s.split("|"); return { q, a }; };
const pair = (s) => ({ es: rows(s).map((r) => cut(r[0])), en: rows(s).map((r) => cut(r[1])) });
const pics = (s) => ({ es: rows(s).map((r) => ({ q: r[0], a: r[2].split("|") })), en: rows(s).map((r) => ({ q: r[1], a: r[2].split("|") })) });

const THEMED = {
  food: ["🍕", "Comida", "Food", `
Algo que siempre lleva queso|pizza|quesadilla|hamburguesa|nachos # Something that always has cheese|pizza|burger|nachos|lasagna
Lo que pides cuando nadie quiere cocinar|pizza|hamburguesas|pollo|sushi # What you order when nobody wants to cook|pizza|burgers|chicken|chinese food
Una verdura que los niños odian|brócoli|espinaca|zanahoria|coliflor # A vegetable kids hate|broccoli|spinach|carrots|peas
Algo que se come con las manos|pizza|pollo|papas|tacos # Something you eat with your hands|pizza|wings|fries|burger
Algo que le pones al pan|mantequilla|queso|jamón|mermelada # Something you put on bread|butter|cheese|ham|jam
Una comida que se come con cuchara|sopa|cereal|helado|yogur # A food you eat with a spoon|soup|cereal|ice cream|yogurt
Un antojo de madrugada|cereal|pizza|galletas|pan # A midnight snack|cereal|pizza|cookies|chips
Algo que siempre se quema|pan|arroz|palomitas|carne # Something that always gets burned|toast|popcorn|rice|cookies
El ingrediente que arruina todo|cebolla|cilantro|aceitunas|pepino # The ingredient that ruins everything|onion|olives|mushrooms|pickles
Un dulce para compartir|chocolate|chicle|gomitas|paletas # A candy to share|chocolate|gum|gummy bears|skittles
Algo que se come frío|helado|sushi|ensalada|gelatina # Something you eat cold|ice cream|sushi|salad|jello
Una comida que ensucia toda la cara|espagueti|alitas|helado|mango # A food that gets all over your face|spaghetti|wings|ice cream|watermelon`],
  family: ["👵", "Familia", "Family", `
Lo que hace papá en el sillón|dormir|ver tele|roncar|comer # What Dad does on the couch|sleep|watch tv|snore|eat
Una pregunta incómoda de los tíos|y la novia|cuándo te casas|qué vas a estudiar|cuánto ganas # An awkward question from an uncle|got a girlfriend|how's school|when will you marry|got a job
Algo que mamá encuentra en un segundo|llaves|calcetines|celular|zapatos # Something Mom finds in one second|keys|socks|phone|shoes
Por qué se pelean los hermanos|control|comida|baño|ropa # What siblings fight about|remote|food|bathroom|clothes
Algo que siempre hay en casa de la abuela|comida|fotos|dulces|plantas # Something Grandma's house always has|food|photos|candy|plants
Una regla de tu casa|lavar los trastes|no gritar|sin celular|quitarse los zapatos # A rule in your house|wash the dishes|no yelling|no phones|shoes off
Un nombre muy común en cualquier familia|josé|maría|juan|luis # A name in every family|john|michael|mary|david
Algo que hereda el hermano menor|ropa|juguetes|zapatos|celular # Something the youngest gets as a hand-me-down|clothes|toys|shoes|phone
Lo que pasa en toda reunión familiar|pelea|baile|comida|fotos # What happens at every family party|a fight|dancing|food|photos
Una mentira que dicen los papás|ya casi llegamos|santa|no tengo dinero|luego vemos # A lie parents tell|almost there|santa|no money|we'll see
Algo que solo papá sabe arreglar|carro|tele|internet|luz # Something only Dad can fix|car|tv|wifi|sink
Lo que hace la familia el domingo|comer|dormir|limpiar|ir a misa # What the family does on Sunday|eat|sleep|clean|church`],
  school: ["🎒", "Escuela", "School", `
Algo que siempre pides prestado en clase|lápiz|pluma|borrador|hoja # Something you always borrow in class|pencil|pen|paper|eraser
Lo mejor de la escuela|recreo|amigos|salida|vacaciones # The best part of school|lunch|friends|recess|going home
Lo que hay debajo de los pupitres|chicle|mochila|basura|dibujos # What's under every desk|gum|backpack|trash|drawings
Lo que haces cinco minutos antes del examen|estudiar|rezar|copiar|llorar # What you do five minutes before a test|study|pray|cry|panic
Algo que dice todo maestro|silencio|siéntense|la tarea|guarden el celular # Something every teacher says|be quiet|sit down|homework|phones away
Un pretexto para salir del salón|baño|agua|enfermería|teléfono # An excuse to leave the classroom|bathroom|water|nurse|office
Algo que se pierde en la escuela|suéter|lápiz|lonchera|cuaderno # Something you lose at school|jacket|pencil|lunchbox|water bottle
La clase más fácil|educación física|arte|música|recreo # The easiest class|gym|art|music|lunch
Algo que se hace en una excursión|cantar|comer|dormir|tomar fotos # Something you do on a field trip|sing|eat|sleep|take photos
Un tipo de alumno que hay en todo salón|payaso|nerd|callado|chismoso # A type of kid in every class|class clown|nerd|quiet one|bully
Lo que haces en una clase aburrida|dormir|dibujar|celular|hablar # What you do in a boring class|sleep|draw|phone|talk
Algo que lleva la mochila y no debería|comida|juguete|basura|piedra # Something in your backpack that shouldn't be there|food|toy|trash|rock`],
  screen: ["🎬", "Cine y Tele", "Movies & TV", `
Una película que todos han visto|titanic|shrek|avatar|frozen # A movie everybody has seen|titanic|shrek|avatar|frozen
Una película de Disney|frozen|rey león|moana|cenicienta # A Disney movie|frozen|lion king|moana|aladdin
Una princesa famosa|cenicienta|blancanieves|elsa|ariel # A famous princess|cinderella|snow white|elsa|ariel
Una película que hace llorar|titanic|coco|up|rey león # A movie that makes you cry|titanic|coco|up|lion king
Un actor o actriz de Hollywood|tom cruise|the rock|brad pitt|will smith # A Hollywood star|tom cruise|the rock|brad pitt|will smith
Lo que siempre pasa en una película de terror|se va la luz|muere alguien|gritos|se separan # What always happens in a scary movie|lights go out|someone dies|screaming|they split up
Un monstruo de película|drácula|frankenstein|godzilla|king kong # A movie monster|dracula|frankenstein|godzilla|king kong
Un personaje verde|shrek|hulk|grinch|yoda # A green character|shrek|hulk|grinch|yoda
Lo que siempre pasa en una telenovela|una boda|una bofetada|un secreto|un hijo perdido # What always happens in a soap opera|a wedding|a slap|a secret|an affair
Un perro famoso|scooby doo|snoopy|pluto|bluey # A famous dog|scooby doo|snoopy|pluto|bluey
Un superhéroe que no usarías de niñero|hulk|deadpool|batman|wolverine # A superhero you'd never hire as a babysitter|hulk|deadpool|batman|wolverine
Una serie para ver toda la noche|stranger things|friends|la casa de papel|el juego del calamar # A show to watch all night|stranger things|friends|squid game|the office`],
  animals: ["🐾", "Animales", "Animals", `
El animal más lento|tortuga|caracol|perezoso|babosa # The slowest animal|turtle|snail|sloth|slug
El animal más tierno|perrito|gatito|panda|conejo # The cutest animal|puppy|kitten|panda|bunny
Un animal que nunca se calla|loro|perro|gallo|chihuahua # An animal that never shuts up|parrot|dog|rooster|chihuahua
Un animal con rayas|cebra|tigre|abeja|pez # An animal with stripes|zebra|tiger|bee|skunk
Un animal de la granja|vaca|gallina|cerdo|caballo # A farm animal|cow|chicken|pig|horse
Un animal que vive en el mar|tiburón|ballena|delfín|pulpo # An animal that lives in the sea|shark|whale|dolphin|octopus
Un animal que comería tu tarea|perro|cabra|ratón|gato # An animal that would eat your homework|dog|goat|mouse|cat
Un animal que manejaría muy mal|perezoso|toro|gato|pollo # An animal that would be a terrible driver|sloth|bull|cat|chicken
Un nombre para un perro|max|firulais|rocky|toby # A name for a dog|max|buddy|rocky|charlie
Un animal en el que te gustaría montar|caballo|elefante|delfín|dragón # An animal you'd love to ride|horse|elephant|dolphin|dragon
Un animal que ganaría una elección|león|perro|zorro|búho # An animal that would win an election|lion|dog|fox|owl
Un animal que no quieres en tu cama|araña|serpiente|cucaracha|rata # An animal you don't want in your bed|spider|snake|cockroach|rat`],
  music: ["🎵", "Música", "Music", `
Un instrumento musical|guitarra|piano|batería|violín # A musical instrument|guitar|piano|drums|violin
Una cantante famosa|shakira|taylor swift|karol g|rihanna # A famous woman singer|taylor swift|beyoncé|rihanna|shakira
Un baile para una boda|vals|salsa|cumbia|macarena # A dance for a wedding|slow dance|macarena|waltz|chicken dance
Dónde cantas más fuerte|regadera|carro|cuarto|concierto # Where you sing the loudest|shower|car|bedroom|concert
Una canción que todos los niños saben|baby shark|pollitos dicen|estrellita|la vaca lola # A song every kid knows|baby shark|twinkle twinkle|abc|wheels on the bus
Un tipo de música|reggaetón|salsa|rock|pop # A kind of music|pop|rap|rock|country
El instrumento más molesto del vecino|batería|trompeta|flauta|bocina # The worst instrument for a neighbor to play|drums|trumpet|recorder|violin
Una canción de cumpleaños o de fiesta|las mañanitas|feliz cumpleaños|la macarena|cielito lindo # A song everyone sings at a party|happy birthday|macarena|cha cha slide|ymca
Una palabra que sale en todas las canciones|amor|corazón|baby|noche # A word in every song|love|baby|heart|night
El ritmo que nadie puede dejar de bailar|salsa|reggaetón|merengue|cumbia # Music nobody can sit still to|reggaeton|disco|salsa|hip hop
Un grupo o banda famosa|bts|beatles|coldplay|queen # A famous band|bts|beatles|coldplay|queen
Lo que nunca falta en un concierto|gritos|luces|gente|celulares # Something at every concert|screaming|lights|people|phones`],
  places: ["🌍", "Lugares", "Places", `
Un país que todos reconocen en el mapa|estados unidos|italia|brasil|china # A country anyone can find on a map|united states|italy|brazil|australia
Un lugar donde siempre hay fila|banco|baño|supermercado|aeropuerto # A place with a line every time|bank|bathroom|dmv|airport
Un lugar donde hay que hablar bajito|biblioteca|iglesia|hospital|cine # A place where you have to whisper|library|church|hospital|theater
Un lugar para una primera cita|cine|restaurante|parque|playa # A place for a first date|movies|restaurant|park|coffee shop
Un país para comer rico|méxico|italia|japón|perú # A country with great food|italy|mexico|japan|france
Lo primero que empacas para un viaje|ropa|cargador|calzones|cepillo # The first thing you pack|clothes|charger|underwear|toothbrush
Un monumento famoso|torre eiffel|pirámides|estatua de la libertad|coliseo # A famous landmark|eiffel tower|statue of liberty|pyramids|big ben
Un lugar muy frío|antártida|polo norte|alaska|rusia # A very cold place|antarctica|north pole|alaska|russia
Un lugar donde te aburres|hospital|escuela|misa|banco # A boring place|doctor's office|school|museum|bank
Algo que se ve por la ventana del avión|nubes|ala|ciudad|mar # Something you see out of a plane window|clouds|wing|city|ocean
Un lugar para esconderse|clóset|debajo de la cama|baño|cortina # A place to hide|closet|under the bed|bathroom|attic
Algo que siempre se olvida en un viaje|cargador|cepillo|pasaporte|calcetines # Something you always forget on a trip|charger|toothbrush|passport|socks`],
  party: ["🎉", "Fiesta", "Party", `
Algo que se rompe en una fiesta|piñata|vaso|silla|celular # Something that breaks at a party|glass|chair|phone|piñata
El primero en llegar a la fiesta|la abuela|el tío|yo|el vecino # The first to arrive at a party|grandma|the uncle|me|the neighbor
Un pretexto para irte temprano de una fiesta|tengo sueño|trabajo mañana|me duele algo|mi mamá # An excuse to leave a party early|i'm tired|work tomorrow|i feel sick|my mom
Una bebida de fiesta|refresco|ponche|agua|jugo # A party drink|soda|punch|water|juice
Un juego de fiesta infantil|sillas|piñata|escondidas|burro # A kids' party game|musical chairs|piñata|hide and seek|limbo
Lo que grita la gente en Año Nuevo|feliz año|salud|diez nueve ocho|viva # What people yell on New Year's|happy new year|cheers|three two one|woo
Algo que se lleva a una fiesta|regalo|hielo|refresco|botana # Something you bring to a party|gift|chips|drinks|ice
Un regalo de último minuto|dinero|chocolates|flores|tarjeta # A last-minute gift|money|chocolates|flowers|gift card
Un sabor de pastel|chocolate|vainilla|fresa|tres leches # A cake flavor|chocolate|vanilla|strawberry|red velvet
Lo que se hace con el pastel antes de comerlo|soplar velas|cantar|morder|pedir deseo # What you do before eating the cake|blow candles|sing|make a wish|take photo
Quién se duerme en la fiesta|el abuelo|el bebé|el tío|papá # Who falls asleep at the party|grandpa|the baby|the uncle|dad
Un día que todo el mundo festeja|navidad|año nuevo|cumpleaños|halloween # A day everybody celebrates|christmas|new year|birthday|halloween`],
  web: ["📱", "Internet", "Internet", `
Lo primero que haces si se descarga el celular|cargarlo|dormir|llorar|leer # What you do when your phone dies|charge it|sleep|cry|read
Un video que todos ven|gatos|bailes|recetas|caídas # A kind of video everyone watches|cats|dances|recipes|fails
Una contraseña malísima|123456|contraseña|mi nombre|1234 # A terrible password|123456|password|my name|1234
El emoji que más se usa|😂|❤️|😭|👍 # The most used emoji|😂|❤️|😭|👍
Una palabra que buscas en Google|clima|recetas|youtube|traductor # Something you google|weather|recipes|youtube|how to
Lo peor de internet|anuncios|comentarios|lentitud|noticias falsas # The worst part of the internet|ads|comments|slow wifi|fake news
Un videojuego famoso|minecraft|fortnite|roblox|mario # A famous video game|minecraft|fortnite|roblox|mario
Algo que mandan las tías por chat|piolines|cadenas|bendiciones|gifs # Something aunts send in the group chat|good morning pics|memes|prayers|gifs
Una razón para bloquear a alguien|tóxico|spam|ex|molesto # A reason to block someone|toxic|spam|ex|annoying
Lo que haces mientras carga un video|esperar|comer|otra app|desesperarte # What you do while a video loads|wait|eat|another app|get mad
Algo que la gente presume en redes|viajes|comida|carro|novio # Something people show off online|trips|food|car|boyfriend
Algo que nunca lees|términos y condiciones|correos|instrucciones|libros # Something you never read|terms and conditions|emails|instructions|books`],
  sport: ["⚽", "Deportes", "Sports", `
Un deporte de los Juegos Olímpicos|natación|gimnasia|atletismo|boxeo # An Olympic sport|swimming|gymnastics|running|boxing
Algo que grita el público|gol|árbitro|vamos|fuera # Something the crowd yells|goal|ref|let's go|boo
Un deporte que se juega en el agua|natación|waterpolo|surf|clavados # A sport in the water|swimming|water polo|surfing|diving
Una selección que gana Mundiales|brasil|argentina|alemania|francia # A country that wins World Cups|brazil|argentina|germany|france
Un ejercicio que todos odian|abdominales|burpees|lagartijas|correr # An exercise everyone hates|burpees|push-ups|running|sit-ups
Un deporte aburrido de ver|golf|ajedrez|beisbol|curling # A sport that's boring to watch|golf|chess|baseball|curling
Algo que llevas al gimnasio|agua|toalla|audífonos|tenis # Something you take to the gym|water|towel|headphones|shoes
Un deportista famoso que no sea futbolista|lebron james|michael jordan|usain bolt|muhammad ali # An athlete who doesn't play soccer|lebron james|michael jordan|usain bolt|serena williams
Un pretexto para no hacer ejercicio|cansancio|sueño|lluvia|mañana empiezo # An excuse not to exercise|tired|sleepy|rain|i'll start monday
Un deporte peligroso|boxeo|paracaidismo|motociclismo|futbol americano # A dangerous sport|boxing|skydiving|football|racing
Un premio por ganar|medalla|trofeo|dinero|copa # A prize for winning|medal|trophy|money|cup
Un deporte que jugaría la abuela|dominó|bingo|yoga|boliche # A sport Grandma would play|bowling|bingo|yoga|golf`],
  magic: ["🦄", "Fantasía", "Fantasy", `
Un deseo para el genio|dinero|salud|más deseos|volar # A wish for the genie|money|health|more wishes|fly
Un superpoder inútil|hablar con piedras|parpadear|oler colores|brillar # A useless superpower|talk to rocks|glow|smell colors|blink fast
Algo que guarda un dragón|oro|princesa|tesoro|huevo # Something a dragon guards|gold|princess|treasure|egg
Una criatura mágica|unicornio|dragón|sirena|hada # A magical creature|unicorn|dragon|mermaid|fairy
Lo primero que harías si fueras invisible|asustar|robar|espiar|entrar al cine # The first thing you'd do if you were invisible|scare people|steal|spy|free movies
A qué época viajarías|dinosaurios|futuro|egipto|edad media # Where you'd go in a time machine|dinosaurs|future|egypt|the 80s
Lo que comen los zombis|cerebros|gente|carne|manos # What zombies eat|brains|people|meat|hands
Algo que lleva una bruja|escoba|sombrero|gato|caldero # Something a witch has|broom|hat|cat|cauldron
Algo que mata a un vampiro|sol|ajo|estaca|cruz # Something that kills a vampire|sun|garlic|stake|cross
Un arma contra los zombis|bate|sartén|espada|machete # A weapon against zombies|bat|frying pan|sword|axe
Dónde viven los extraterrestres|marte|luna|espacio|área 51 # Where aliens live|mars|moon|space|area 51
Algo que haría un robot por ti|limpiar|tarea|cocinar|trabajar # Something a robot would do for you|clean|homework|cook|work`],
  life: ["🏠", "El Día a Día", "Everyday Life", `
Algo que se rompe siempre en la casa|vaso|plato|tele|silla # Something that always breaks at home|glass|plate|tv|chair
Lo que haces al llegar a casa|quitarme los zapatos|comer|dormir|bañarme # What you do when you get home|take shoes off|eat|sleep|shower
Algo que da mucha pereza|lavar|cocinar|levantarse|limpiar # Something you're too lazy to do|dishes|cook|get up|clean
Algo que hay en todos los cajones|cables|pilas|calcetines|basura # Something in every junk drawer|cables|batteries|pens|trash
Un color de carro que ves a diario|blanco|negro|gris|rojo # A car color you see every day|white|black|gray|red
Algo que se compra y casi no se usa|bicicleta fija|libro|caminadora|ropa # Something you buy and never use|treadmill|book|exercise bike|clothes
Un ruido que no te deja dormir|ronquidos|perro|mosquito|vecinos # A noise that keeps you awake|snoring|dog|mosquito|neighbors
Lo que haces cuando no hay luz|dormir|velas|hablar|quejarse # What you do in a blackout|sleep|candles|talk|complain
Algo que se pide prestado al vecino|azúcar|sal|escalera|herramientas # Something you borrow from a neighbor|sugar|salt|ladder|tools
Algo que llevas si llueve|paraguas|chamarra|botas|impermeable # Something you take when it rains|umbrella|jacket|boots|raincoat
Una excusa por llegar tarde|tráfico|me dormí|alarma|lluvia # An excuse for being late|traffic|overslept|alarm|rain
Algo que huele delicioso|pan|café|perfume|flores # Something that smells amazing|bread|coffee|perfume|flowers`],
};
export const THEMES = Object.fromEntries(Object.entries(THEMED).map(([k, [icon, es, en]]) => [k, { icon, es, en }]));
const typed = { es: [], en: [] };
for (const [k, v] of Object.entries(THEMED)) { const p = pair(v[3]); for (const L of ["es", "en"]) typed[L].push(...p[L].map((x) => ({ ...x, th: k }))); }

export const ADD = {
  typed,
  star: pair(`
Lo que {a} pide en un restaurante|hamburguesa|pasta|pollo # What {a} orders at a restaurant|burger|pasta|chicken
El dulce favorito de {a}|chocolate|gomitas|chicle # {a}'s favorite candy|chocolate|gummies|gum
La película favorita de {a}|titanic|shrek|coco # {a}'s favorite movie|titanic|shrek|star wars
El peor hábito de {a}|celular|llegar tarde|dormir # {a}'s worst habit|phone|being late|sleeping
Lo que {a} hace cuando nadie ve|bailar|comer|cantar # What {a} does when nobody is watching|dance|eat|sing
Lo que {a} llevaría a una isla desierta|celular|comida|agua # What {a} would take to a desert island|phone|food|water
El apodo perfecto para {a}|jefe|loco|dormilón # The perfect nickname for {a}|boss|crazy|sleepy
El deporte de {a}|futbol|basquetbol|ninguno # {a}'s sport|soccer|basketball|none
Lo que {a} no puede dejar de comprar|ropa|comida|zapatos # What {a} can't stop buying|clothes|food|shoes
La palabra que más dice {a}|no|literal|ok # The word {a} says the most|no|literally|bro
La materia que {a} reprobaría|matemáticas|química|historia # The class {a} would fail|math|chemistry|history
Lo que {a} haría si fuera presidente|vacaciones|bajar precios|renunciar # What {a} would do as president|more holidays|lower prices|quit
La hora en que se duerme {a}|12|11|10 # The time {a} goes to sleep|12|11|10
El personaje que sería {a}|shrek|batman|elsa # The character {a} would be|shrek|batman|elsa
Lo que hay en el cuarto de {a}|ropa tirada|plantas|posters # What's in {a}'s room|dirty clothes|plants|posters
El desayuno de {a}|huevos|cereal|nada # {a}'s breakfast|eggs|cereal|nothing
Lo que pone nervioso a {a}|exámenes|hablar en público|médico # What makes {a} nervous|tests|public speaking|doctor
El regalo ideal para {a}|dinero|ropa|celular # The ideal gift for {a}|money|clothes|phone
Lo que {a} haría en un apocalipsis zombi|esconderse|correr|pelear # What {a} would do in a zombie apocalypse|hide|run|fight
Un país donde viviría {a}|españa|estados unidos|japón # A country where {a} would live|spain|usa|japan
Lo que {a} jamás comería|insectos|hígado|sushi # What {a} would never eat|bugs|liver|sushi
La canción que canta {a} en la regadera|reggaetón|shakira|baladas # What {a} sings in the shower|pop|taylor swift|rap
Lo que {a} dice al enojarse|nada|déjame|ya # What {a} says when angry|nothing|leave me|stop
La tarea de la casa que {a} odia|trastes|baño|barrer # The chore {a} hates|dishes|bathroom|sweeping
Lo que {a} comería todos los días|pizza|arroz|pollo # What {a} could eat every day|pizza|rice|chicken
La mascota ideal de {a}|perro|gato|ninguna # {a}'s ideal pet|dog|cat|none
El lugar donde {a} se siente feliz|cama|playa|casa # {a}'s happy place|bed|beach|home
Lo que {a} sería en otra vida|gato|rey|famoso # What {a} would be in another life|cat|king|famous`),
  this: pair(`
Carro|moto # Car|motorcycle
Papas|ensalada # Fries|salad
Piña|sandía # Pineapple|watermelon
Gimnasio|sillón # Gym|couch
Ventilador|aire acondicionado # Fan|air conditioning
Tenis|sandalias # Sneakers|sandals
Hamburguesa|hot dog # Burger|hot dog
Mantequilla|mermelada # Butter|jam
Libro|película # Book|movie
Rock|reggaetón # Rock|reggaeton
Gatito|perrito # Kitten|puppy
Lunes|domingo en la noche # Monday|Sunday night
Dibujar|cantar # Draw|sing
Sol|lluvia # Sun|rain
Fresa|chocolate # Strawberry|chocolate
Leche primero|cereal primero # Milk first|cereal first
Almohada dura|almohada blanda # Hard pillow|soft pillow
Montaña rusa|carritos chocones # Roller coaster|bumper cars
Iphone|android # Iphone|android
Ser el más alto|ser el más rápido # Be the tallest|be the fastest
Campamento|hotel # Camping|hotel
Arroz|pasta # Rice|pasta
Correr|nadar # Run|swim
Vampiro|hombre lobo # Vampire|werewolf
Batman|spider-man # Batman|spider-man
Palomitas dulces|palomitas saladas # Sweet popcorn|salty popcorn
Pasado|futuro # Past|future
Tren fantasma|laberinto de espejos # Ghost train|mirror maze
Bañera|regadera # Bath|shower
Guitarra|piano # Guitar|piano
Dinero|fama # Money|fame
Amanecer|atardecer # Sunrise|sunset
Marcador|crayón # Marker|crayon
Una siesta|un paseo # A nap|a walk
Sentarse adelante|sentarse atrás # Sit in front|sit in the back
Reír hasta llorar|dormir hasta tarde # Laugh till you cry|sleep in`),
  rather: pair(`
Tener manos de pies|tener pies de manos # Have feet for hands|have hands for feet
Hablar siempre gritando|hablar siempre susurrando # Always shout|always whisper
Pelear con 100 patitos|pelear con un pato gigante # Fight 100 tiny ducks|fight one giant duck
Oler a pescado|oler a pies # Smell like fish|smell like feet
Reírte en un funeral|llorar en una fiesta # Laugh at a funeral|cry at a party
Bailar cada vez que oyes música|cantar todo lo que dices # Dance whenever you hear music|sing all you say
Usar traje de baño en la nieve|usar abrigo en la playa # Swimsuit in the snow|winter coat at the beach
Comer un limón entero|comer una cebolla entera # Eat a whole lemon|eat a whole onion
Vivir con un fantasma|vivir con un payaso # Live with a ghost|live with a clown
Tener cola de mono|tener orejas de conejo # Have a monkey tail|have bunny ears
Que mamá lea tus mensajes|que papá vea tus búsquedas # Mom reads your texts|Dad sees your searches
Saber cuándo mueres|saber cómo mueres # Know when you'll die|know how you'll die
Sudar mayonesa|llorar salsa picante # Sweat mayonnaise|cry hot sauce
Un año sin pizza|un año sin chocolate # A year without pizza|a year without chocolate
Dormir en el piso|dormir parado # Sleep on the floor|sleep standing up
Hablar con los animales|hablar todos los idiomas # Talk to animals|speak every language
Estornudar brillantina|eructar burbujas # Sneeze glitter|burp bubbles
Ser famoso y pobre|ser rico y desconocido # Be famous and poor|be rich and unknown
Cejas gigantes|sin cejas # Giant eyebrows|no eyebrows
Caminar siempre de espaldas|caminar siempre saltando # Always walk backwards|always hop
Una cucaracha en tu cama|una cucaracha en tu comida # A roach in your bed|a roach in your food
Perder el celular|perder las llaves de la casa # Lose your phone|lose your house keys
Ser el peor cantante del mundo|ser el peor cocinero del mundo # Be the world's worst singer|be the world's worst cook
Pausar el tiempo|regresar el tiempo # Pause time|rewind time
Comida sin sal|postre sin azúcar # Food without salt|dessert without sugar
Que te persiga una abeja|que te persiga un ganso # Chased by a bee|chased by a goose
Lavar los trastes un mes|limpiar el baño un mes # Dishes for a month|toilets for a month
Usar la misma ropa un año|comer lo mismo un año # Same clothes for a year|same food for a year
Tener tres ojos|tener tres brazos # Have three eyes|have three arms
Vivir en un castillo embrujado|vivir en un submarino # Live in a haunted castle|live in a submarine
Decir siempre la verdad|mentir siempre # Always tell the truth|always lie
Un elefante chiquito|un hámster gigante # A tiny elephant|a giant hamster
Cantar en un estadio|pelear en un ring # Sing in a stadium|fight in a ring
Elevador atorado con tu ex|elevador atorado con tu jefe # Stuck in an elevator with your ex|stuck in an elevator with your boss
Picazón que no se quita|hipo que no se quita # An itch that never stops|hiccups that never stop`),
  emoji: pics(`
Cuando suena la alarma # When the alarm goes off # 😡|😴|😭|💀|🏃|🧟
Cuando te toca lavar los trastes # When it's your turn to wash the dishes # 😭|🏃|🙄|🧽|🤢|😴
Tu cara al ver una cucaracha # Your face when you see a cockroach # 😱|🏃|🩴|😭|💀|😎
El tío en la fiesta # The uncle at the party # 🕺|🍺|😴|🗣️|🤪|🎤
Cuando ganas un juego de mesa # When you win a board game # 😎|🏆|🤣|💃|😈|🥳
Cuando pierdes un juego de mesa # When you lose a board game # 😡|😭|🤬|🙄|🔪|😇
La primera cita # The first date # 😍|😳|🌹|🤢|😅|💔
El examen sorpresa # A pop quiz # 😱|💀|🙏|😭|😴|😎
Cuando te cantan las mañanitas # When everyone sings you happy birthday # 😳|🥳|😊|🙈|🎂|😭
Tu cuenta de banco # Your bank account # 💸|💀|🤑|😭|🕳️|📉
El hermano menor # The youngest sibling # 👶|😈|😇|👑|😭|🐒
El hermano mayor # The oldest sibling # 👑|😎|😡|🤓|💪|😴
Tu pelo al despertar # Your hair when you wake up # 🦁|🌪️|💥|🧹|😎|🐔
Un viaje largo en carro # A long car ride # 😴|🤢|🎶|😡|🍟|🚽
Comer algo muy picante # Eating something very spicy # 🥵|🔥|😭|🌶️|💀|😎
El gato de la casa # The family cat # 👑|😼|😴|🔪|😇|💩
El gimnasio en enero # The gym in January # 💪|😭|👥|🥵|🏃|💀
Una llamada de un número desconocido # A call from an unknown number # 🤨|📵|😱|👻|🏃|💰
El vecino a las 3 de la mañana # The neighbor at 3 in the morning # 🥁|🎉|😡|👻|🔨|😴
Encontrarte a tu maestro en el súper # Seeing your teacher at the store # 😳|🏃|🙈|👋|😱|😎
La película de terror # The horror movie # 😱|🙈|👻|😴|😂|🍿
Cuando se cae tu celular # When your phone falls # 😱|💔|🙏|😭|💀|🤞
Un abrazo de la abuela # A hug from Grandma # 🥰|❤️|😭|🍪|🤗|😵
Cuando llega el paquete # When the package arrives # 🥳|📦|🏃|😍|🤑|💃`),
  who: pair(`
¿Quién olvidaría su propio cumpleaños? # Who would forget their own birthday?
¿Quién hablaría con un fantasma? # Who would talk to a ghost?
¿Quién se quedaría dormido en su boda? # Who would fall asleep at their own wedding?
¿Quién sería el peor espía? # Who would be the worst spy?
¿Quién se tropieza sin que haya nada? # Who trips over nothing?
¿Quién saldría en las noticias? # Who would end up on the news?
¿Quién se reiría en un funeral? # Who would laugh at a funeral?
¿Quién sería el villano de la película? # Who would be the villain of the movie?
¿Quién moriría primero en una película de terror? # Who would die first in a scary movie?
¿Quién se come lo que no es suyo? # Who eats food that isn't theirs?
¿Quién gasta más papel de baño? # Who uses the most toilet paper?
¿Quién habla dormido? # Who talks in their sleep?
¿Quién tiene la risa más contagiosa? # Who has the most contagious laugh?
¿Quién se toma más selfies? # Who takes the most selfies?
¿Quién es el jefe de verdad aquí? # Who is the real boss here?
¿Quién se perdería en un centro comercial? # Who would get lost in a mall?
¿Quién ganaría un concurso de comer? # Who would win an eating contest?
¿Quién viviría en la luna? # Who would live on the moon?
¿Quién se enoja por hambre? # Who gets angry when hungry?
¿Quién le gritaría a un árbitro? # Who would yell at a referee?
¿Quién tiene el cuarto más desordenado? # Who has the messiest room?
¿Quién llamaría a mamá primero en una emergencia? # Who would call Mom first in an emergency?
¿Quién sería el mejor maestro? # Who would be the best teacher?
¿Quién se quedaría sin batería todos los días? # Whose phone is always dying?
¿Quién sería buen detective? # Who would make a good detective?
¿Quién se pelearía con un ganso? # Who would fight a goose?
¿Quién tiene más secretos? # Who has the most secrets?
¿Quién lloraría por un juguete roto? # Who would cry over a broken toy?
¿Quién ganaría un programa de cocina? # Who would win a cooking show?
¿Quién compraría algo inútil por internet? # Who would buy something useless online?
¿Quién sería el primero en renunciar en una isla? # Who would give up first on a desert island?
¿Quién exagera más las historias? # Who exaggerates stories the most?
¿Quién dice "ya voy" y no ha salido de casa? # Who says "on my way" while still at home?
¿Quién se sabe todas las canciones? # Who knows the words to every song?
¿Quién sería el mejor superhéroe? # Who would be the best superhero?
¿Quién regañaría a un policía? # Who would scold a police officer?
¿Quién tiene mejor suerte? # Who is the luckiest?
¿Quién sería un gato en otra vida? # Who was a cat in a past life?`),
  number: pair(`
¿Qué tan rico es el brócoli? # How tasty is broccoli?
¿Qué tan puntual es este grupo? # How punctual is this group?
¿Qué tan difícil es guardar un chisme? # How hard is it to keep gossip to yourself?
¿Qué tan bien bailamos? # How well do we dance?
¿Qué tan cansados estamos hoy? # How tired are we today?
¿Qué tan bueno es el café? # How good is coffee?
¿Qué tan feo es el lunes? # How awful are Mondays?
¿Qué tan ordenado está tu cuarto? # How tidy is your room?
¿Qué tanto miedo da la oscuridad? # How scary is the dark?
¿Qué tan probable es que alguien aquí se haga famoso? # How likely is it that someone here gets famous?
¿Qué tan importante es tender la cama? # How important is making the bed?
¿Qué tan bueno eres para mentir? # How good are you at lying?
¿Qué tan rico es el helado en invierno? # How good is ice cream in winter?
¿Qué tan malo es hacer trampa en un juego? # How bad is it to cheat in a game?
¿Qué tan grave es olvidar un cumpleaños? # How serious is forgetting a birthday?
¿Qué porcentaje de la gente se baña cantando? # What percent of people sing in the shower?
¿Qué porcentaje de la gente se saca los mocos? # What percent of people pick their nose?
¿Qué porcentaje de tu ropa sí usas? # What percent of your clothes do you really wear?
¿Qué tan bien aguantas el picante? # How well do you handle spicy food?
¿Qué tan incómodo es el silencio en un elevador? # How awkward is silence in an elevator?
¿Qué tan divertidas son las bodas? # How fun are weddings?
¿Qué tan bien cantamos? # How well do we sing?
¿Qué tan molesto es que mastiquen fuerte? # How annoying is loud chewing?
¿Qué tan inteligentes son los gatos? # How smart are cats?
¿Qué tan listos estamos para los zombis? # How ready are we for zombies?
¿Qué tan caro es salir a comer? # How expensive is eating out?
¿Qué tan bien manejaría la abuela en una carrera? # How well would Grandma do in a car race?
¿Qué tan rico es comer en la cama? # How good is eating in bed?
¿Qué tan competitivos somos? # How competitive are we?
¿Qué tan bien va esta noche? # How well is tonight going?`),
  letter: pair(`
Un animal con C|conejo|cabra|caballo # An animal with D|dog|dolphin|duck
Un animal con T|tigre|tortuga|tiburón # An animal with T|tiger|turtle|turkey
Un animal con L|león|lobo|loro # An animal with L|lion|lizard|llama
Un animal con E|elefante|erizo|escorpión # An animal with E|elephant|eagle|eel
Una comida con H|hamburguesa|huevo|helado # A food with H|hamburger|hot dog|ham
Una comida con S|sopa|sushi|salchicha # A food with S|soup|sushi|sandwich
Una comida con C|carne|cereal|camarones # A food with B|bread|burger|bacon
Una comida con E|ensalada|espagueti|empanada # A food with E|eggs|eggplant|enchiladas
Un país con A|argentina|alemania|australia # A country with A|argentina|australia|austria
Un país con E|españa|ecuador|egipto # A country with E|egypt|england|ecuador
Un país con P|perú|panamá|portugal # A country with P|peru|poland|portugal
Una ciudad con M|madrid|miami|monterrey # A city with M|miami|madrid|moscow
Una ciudad con B|barcelona|bogotá|berlín # A city with B|boston|barcelona|berlin
Un nombre de niño con A|antonio|andrés|alejandro # A boy's name with A|adam|andrew|anthony
Un nombre de niña con S|sofía|sara|sandra # A girl's name with S|sarah|sophia|sandra
Un nombre de niño con L|luis|lucas|leo # A boy's name with L|luke|leo|liam
Un nombre de niña con A|ana|andrea|alicia # A girl's name with A|anna|amy|alice
Una fruta con P|plátano|piña|pera # A fruit with B|banana|blueberry|blackberry
Una bebida con C|café|coca|chocolate # A drink with C|coffee|coke|cocoa
Un trabajo con P|policía|piloto|profesor # A job with P|police|pilot|plumber
Un trabajo con M|médico|maestro|mecánico # A job with M|mechanic|musician|magician
Un deporte con F|futbol|frontón|fisicoculturismo # A sport with F|football|fencing|fishing
Algo que da miedo con F|fantasma|fuego|feo # Something scary with G|ghost|goblin|grave
Algo del baño con T|toalla|taza|tina # Something in the bathroom with S|soap|shampoo|shower
Una prenda con C|camisa|calcetines|chamarra # Something you wear with S|shirt|socks|shoes
Una prenda con P|pantalón|pijama|playera # Something you wear with P|pants|pajamas|pullover
Una parte del cuerpo con C|cabeza|cuello|codo # A body part with N|nose|neck|nails
Algo de una fiesta con P|pastel|piñata|payaso # Something at a party with C|cake|candy|clown
Un vehículo con C|carro|camión|camioneta # A vehicle with T|truck|train|taxi
Algo del cielo con E|estrella|eclipse|espacio # Something in the sky with S|sun|stars|satellite
Un personaje con B|batman|bob esponja|barbie # A character with B|batman|barbie|bugs bunny
Una palabra de amor con B|beso|bebé|bonita # A word of love with H|hug|honey|heart`),
  fill: pair(`
No le digas a mamá que rompí ___|el florero|la tele|un plato # Don't tell Mom I broke the ___|vase|tv|window
Lo más caro de mi casa es ___|la tele|el refri|mi hermano # The most expensive thing in my house is the ___|tv|fridge|car
Mi vecino está loco, tiene un ___ en el patio|león|tanque|cocodrilo # My neighbor is crazy, there's a ___ in the yard|lion|tank|crocodile
Se busca: ___ perdido|perro|gato|calcetín # Lost: one ___|dog|cat|sock
Si fuera millonario compraría ___|una isla|un avión|una casa # If I were a millionaire I'd buy a ___|island|plane|mansion
Abuela, ya no quiero más ___|comida|sopa|besos # Grandma, no more ___, please|food|soup|kisses
El doctor me prohibió ___|el azúcar|el refresco|correr # The doctor said no more ___|sugar|soda|salt
Lo encontré debajo del sillón: ___|una moneda|un calcetín|el control # I found it under the couch: a ___|coin|sock|remote
La boda se canceló por culpa de ___|la suegra|la lluvia|el novio # The wedding was cancelled because of the ___|groom|rain|mother in law
Mi primera palabra fue ___|mamá|papá|agua # My first word was ___|mama|dada|no
Me despidieron por ___|dormir|llegar tarde|robar # I got fired for ___|sleeping|being late|stealing
En mi mochila solo hay ___|basura|libros|comida # My backpack is full of ___|trash|books|food
El piloto dijo: señores, se acabó ___|la gasolina|el café|la comida # The pilot said: folks, we're out of ___|gas|coffee|snacks
Nunca salgas de casa sin ___|celular|llaves|zapatos # Never leave home without your ___|phone|keys|shoes
Mi tío jura que vio un ___|ovni|fantasma|tiburón # My uncle swears he saw a ___|ufo|ghost|bigfoot
Por favor, no alimenten a ___|los monos|los patos|mi hermano # Please do not feed the ___|monkeys|ducks|kids
El secreto de la felicidad es ___|dormir|el amor|comer # The secret to happiness is ___|sleep|love|food
Gané la lotería y lo gasté todo en ___|tacos|ropa|zapatos # I won the lottery and spent it all on ___|food|clothes|shoes
Me duele ___ de tanto reír|la panza|la cara|la boca # My ___ hurts from laughing|stomach|face|belly
La sopa sabe a ___|agua|pies|sal # This soup tastes like ___|water|feet|salt
Si suena raro el carro, súbele a ___|la música|la radio|la ventana # If the car makes a weird noise, turn up the ___|music|radio|heat
Mi gato me mira como si yo fuera ___|comida|su sirviente|tonto # My cat looks at me like I'm ___|food|his servant|stupid
Prohibido entrar con ___|comida|perros|zapatos # No ___ allowed|food|dogs|shoes
Capitán, ¡hay un ___ en el barco!|agujero|tiburón|fantasma # Captain, there's a ___ on the ship!|hole|rat|ghost
Mañana empiezo ___|la dieta|el gimnasio|a estudiar # Tomorrow I start ___|my diet|the gym|studying
El mejor invento del mundo es ___|internet|la pizza|la rueda # The best invention ever is ___|the internet|pizza|the wheel
Hice la maleta y olvidé ___|los calzones|el cepillo|el cargador # I packed my bag and forgot my ___|underwear|toothbrush|charger
¡Auxilio, se escapó ___!|el perro|el león|el hámster # Help, the ___ escaped!|dog|lion|hamster`),
  color: pair(`
El color de los viernes # The color of Fridays
El color de los celos # The color of jealousy
El color del invierno # The color of winter
El color de un secreto # The color of a secret
El color del número 3 # The color of the number 3
El color de la suerte # The color of luck
El color de estar enfermo # The color of being sick
El color del dinero # The color of money
El color de la escuela # The color of school
El color de la vergüenza # The color of embarrassment
El color de una mentira # The color of a lie
El color de la fiesta # The color of a party
El color de los domingos # The color of Sundays
El color de la magia # The color of magic
El color del silencio # The color of silence
El color de un superhéroe # The color of a superhero
El color de una idea # The color of an idea
El color de la tristeza # The color of sadness
El color de tu cuarto # The color of your room
El color del capitán # The color of the captain`),
  many: pair(`
¿Cuántos hemos stalkeado a alguien en redes? # How many of us have stalked someone online?
¿Cuántos nos hemos quedado dormidos en el cine? # How many of us have fallen asleep at the movies?
¿Cuántos hemos mandado un mensaje a la persona equivocada? # How many of us have texted the wrong person?
¿Cuántos sabemos andar en bicicleta? # How many of us can ride a bike?
¿Cuántos hemos pedido comida y dicho que la cocinamos? # How many of us have ordered food and said we cooked it?
¿Cuántos hemos fingido que no vimos un mensaje? # How many of us have pretended not to see a text?
¿Cuántos le hablamos a la tele? # How many of us talk to the TV?
¿Cuántos hemos bailado solos frente al espejo? # How many of us have danced alone in front of a mirror?
¿Cuántos dormimos con calcetines? # How many of us sleep with socks on?
¿Cuántos hemos subido a un avión? # How many of us have been on a plane?
¿Cuántos nos comemos la orilla de la pizza? # How many of us eat the pizza crust?
¿Cuántos hemos olvidado el nombre de alguien al saludarlo? # How many of us have forgotten someone's name while greeting them?
¿Cuántos tenemos más de 1,000 fotos en el celular? # How many of us have over 1,000 photos on our phone?
¿Cuántos hemos dicho "ya voy" sin movernos? # How many of us have said "coming!" without moving?
¿Cuántos desayunamos hoy? # How many of us had breakfast today?
¿Cuántos nos tronamos los dedos? # How many of us crack our knuckles?
¿Cuántos hemos ganado un concurso? # How many of us have won a contest?
¿Cuántos sabemos cocinar arroz? # How many of us can cook rice?
¿Cuántos hemos visto una estrella fugaz? # How many of us have seen a shooting star?
¿Cuántos preferimos el frío? # How many of us prefer cold weather?
¿Cuántos hemos reído hasta que nos salió bebida por la nariz? # How many of us have laughed until a drink came out of our nose?
¿Cuántos usamos la misma contraseña para todo? # How many of us use the same password for everything?
¿Cuántos nos hemos cortado el pelo solos? # How many of us have cut our own hair?
¿Cuántos hemos cantado en un karaoke? # How many of us have sung karaoke?
¿Cuántos comeríamos un insecto por 100 dólares? # How many of us would eat a bug for 100 dollars?
¿Cuántos hemos llamado "mamá" a una maestra? # How many of us have called a teacher "Mom"?
¿Cuántos ponemos más de una alarma? # How many of us set more than one alarm?
¿Cuántos nos hemos perdido en una tienda de niños? # How many of us got lost in a store as kids?
¿Cuántos hemos revisado el refri dos veces esperando algo nuevo? # How many of us check the fridge twice hoping for something new?
¿Cuántos nos subiríamos a un cohete mañana? # How many of us would get on a rocket tomorrow?
¿Cuántos queremos otra partida después de esta? # How many of us want another game after this one?
¿Cuántos traemos calcetines iguales ahora? # How many of us are wearing matching socks right now?`),
  act: pair(`
Hagan como mono hambriento # Act like a hungry monkey
Pongan cara de bebé que chupa limón # Make the face of a baby tasting a lemon
Corran en cámara lenta # Run in slow motion
Hagan como zombi que perdió su zapato # Be a zombie who lost a shoe
Toquen una guitarra invisible # Play an invisible guitar
Saluden como reyes # Wave like royalty
Hagan como dinosaurio con brazos cortos # Be a dinosaur with tiny arms
Pongan cara de foto de pasaporte # Make your passport photo face
Desfilen como modelos # Walk like a runway model
Hagan como gallo a las 5 de la mañana # Be a rooster at 5 in the morning
Peleen con un mosquito # Fight a mosquito
Imiten a un maestro enojado # Imitate an angry teacher
Hagan como si el piso fuera lava # Act like the floor is lava
Estornuden de la forma más exagerada # Do the most dramatic sneeze ever
Den la noticia más triste del mundo # Announce the saddest news in the world
Hagan como gato que ve un pepino # Be a cat that sees a cucumber
Bailen como los abuelos # Dance like Grandpa
Ríanse sin hacer ruido # Laugh without making a sound
Hagan como astronautas en la luna # Walk like astronauts on the moon
Finjan que levantan 200 kilos # Pretend to lift 400 pounds
Pongan cara de enamorados # Make your most in-love face
Hagan como si vieran un fantasma # Act like you just saw a ghost
Dirijan una orquesta # Conduct an orchestra
Hagan su mejor paso prohibido # Show your wildest dance move
Imiten a alguien hablando por teléfono con el banco # Imitate someone on the phone with the bank
Desmáyense como en las películas # Faint like in the movies
Hagan como mesero con diez platos # Be a waiter carrying ten plates
Hagan como comentarista de futbol # Be a sports announcer
Hagan como flamenco parado en un pie # Stand like a flamingo
Posen como estatua famosa # Pose like a famous statue
Hagan el sonido de una moto vieja # Make the sound of an old motorcycle
Celebren un gol en la final # Celebrate a goal in the final`),
  pics: pair(`
🦁👑|rey león|león|rey # 🦁👑|lion king|lion|king
🕷️👨|spider-man|araña|hombre # 🕷️👨|spider-man|spider|man
❄️👸|frozen|elsa|princesa # ❄️👸|frozen|elsa|princess
🚢🧊💔|titanic|barco|iceberg # 🚢🧊💔|titanic|boat|iceberg
🐀👨‍🍳|ratatouille|ratón|chef # 🐀👨‍🍳|ratatouille|rat|chef
🧙‍♂️⚡👓|harry potter|mago|magia # 🧙‍♂️⚡👓|harry potter|wizard|magic
🐠🔍|buscando a nemo|nemo|pez # 🐠🔍|finding nemo|nemo|fish
🏠🎈👴|up|globos|abuelo # 🏠🎈👴|up|balloons|grandpa
🦇👨🌃|batman|murciélago|vampiro # 🦇👨🌃|batman|bat|vampire
🧅👹🐴|shrek|ogro|burro # 🧅👹🐴|shrek|ogre|donkey
👻🚫|cazafantasmas|sin fantasmas|miedo # 👻🚫|ghostbusters|no ghosts|fear
🦖🏝️|jurassic park|dinosaurio|isla # 🦖🏝️|jurassic park|dinosaur|island
🍎👸😴|blancanieves|bella durmiente|manzana # 🍎👸😴|snow white|sleeping beauty|apple
👠🕛🎃|cenicienta|zapato|halloween # 👠🕛🎃|cinderella|shoe|halloween
🤖❤️🌱|wall-e|robot|planta # 🤖❤️🌱|wall-e|robot|plant
💀🎸🇲🇽|coco|día de muertos|mariachi # 💀🎸🇲🇽|coco|day of the dead|mariachi
🦑🎮|juego del calamar|calamar|videojuego # 🦑🎮|squid game|squid|video game
🐷🏠🐺|tres cochinitos|cerdo|lobo # 🐷🏠🐺|three little pigs|pig|wolf
👧🔴🐺|caperucita roja|lobo|niña # 👧🔴🐺|red riding hood|wolf|girl
🌞🏖️😎|vacaciones|playa|verano # 🌞🏖️😎|vacation|beach|summer
🌧️🌈|arcoíris|lluvia|esperanza # 🌧️🌈|rainbow|rain|hope
😴📚|estudiar|tarea|clase aburrida # 😴📚|studying|homework|boring class
🎂🎁🎈|cumpleaños|fiesta|pastel # 🎂🎁🎈|birthday|party|cake
💍👰🤵|boda|casarse|anillo # 💍👰🤵|wedding|marriage|ring
🚗🚗🚗😡|tráfico|carros|enojo # 🚗🚗🚗😡|traffic|cars|road rage
🍔🍟🥤|mcdonald's|comida rápida|combo # 🍔🍟🥤|mcdonald's|fast food|combo
🎄🎅🦌|navidad|santa|reno # 🎄🎅🦌|christmas|santa|reindeer
🏋️🥗💧|dieta|gimnasio|ejercicio # 🏋️🥗💧|diet|gym|exercise
🌙🐺👨|hombre lobo|luna llena|lobo # 🌙🐺👨|werewolf|full moon|wolf
🧟🧠|zombi|cerebro|apocalipsis # 🧟🧠|zombie|brain|apocalypse
📱🔋😱|sin batería|celular|cargador # 📱🔋😱|no battery|phone|charger
👶🍼😭|bebé|hambre|llorar # 👶🍼😭|baby|hungry|crying
🐔➡️🛣️|gallina|cruzar la calle|chiste # 🐔➡️🛣️|chicken|cross the road|joke
🌮🌮🌮🤢|indigestión|tacos|empacho # 🌮🌮🌮🤢|stomachache|tacos|sick
🐟🍚🥢|sushi|japón|pescado # 🐟🍚🥢|sushi|japan|fish
👽🛸🐄|extraterrestres|ovni|vaca # 👽🛸🐄|aliens|ufo|cow
💔🍦😭|ruptura|tristeza|desamor # 💔🍦😭|breakup|sad|heartbreak
🏴‍☠️🗺️💰|tesoro|pirata|piratas del caribe # 🏴‍☠️🗺️💰|treasure|pirate|pirates of the caribbean`),
  spot: pics(`
Se perdieron en el zoológico. ¿Dónde se encuentran? # You got lost at the zoo. Where do you meet? # 🦁|🐘|🐒|🦒|🐧|🐍|🚻|🍦|🚪
Se perdieron en el centro comercial. ¿Dónde se encuentran? # You got lost at the mall. Where do you meet? # 🍔|👟|🎮|🚻|⛲|🎬|📚|🚪|🧸
Se perdieron en la playa. ¿Dónde se encuentran? # You got lost at the beach. Where do you meet? # 🌴|🏖️|🍦|🚤|🏐|🚻|🗼|🦀|🅿️
Se perdieron en la feria. ¿Dónde se encuentran? # You got lost at the fair. Where do you meet? # 🎡|🎢|🎠|🍿|🎯|👻|🎪|🚻|🎟️
Se perdieron en la escuela. ¿Dónde se encuentran? # You got lost at school. Where do you meet? # 📚|🏀|🍽️|🚻|🔬|🎨|🚪|🚌|🌳
Se perdieron en el aeropuerto. ¿Dónde se encuentran? # You got lost at the airport. Where do you meet? # ✈️|🧳|☕|🚻|🛂|🍔|🚕|🎁|ℹ️
Se perdieron en París. ¿Dónde se encuentran? # You got lost in Paris. Where do you meet? # 🗼|🥐|⛪|🖼️|🚇|☕|🌉|🏨|🌳
Llegaron los zombis. ¿A dónde corren todos? # The zombies are here. Where does everyone run? # 🏥|🏫|🏪|⛪|🚓|🏠|🚁|⛰️|⚓
Se va la luz en casa. ¿Dónde se juntan? # The lights go out at home. Where do you meet? # 🛋️|🛏️|🍳|🚽|🚪|🚗|🌳|🧺|🪜
Un barco se hunde. ¿Qué agarran todos? # The ship is sinking. What does everyone grab? # 🛟|🍫|💰|📱|🐶|🧥|🔦|🎸|💧
Todos piden el mismo postre. ¿Cuál? # Everyone orders the same dessert. Which one? # 🍰|🍩|🍪|🍦|🍮|🧁|🥧|🍫|🍓
Entran nueve carros a la carrera. ¿A cuál le apuestan? # Nine vehicles race. Which one do you all bet on? # 🏎️|🚜|🚌|🚑|🚓|🛵|🚲|🚚|🛴
Elijan la misma mascota para el equipo # Pick the same mascot for the team # 🦁|🐻|🦅|🦈|🐺|🐯|🐸|🦖|🐔
El genio solo da un regalo al grupo. ¿Cuál? # The genie gives the group one gift. Which one? # 💰|🏰|🚀|❤️|🧠|🍕|✈️|👑|🕰️
Hay nueve puertas. Entren todos por la misma # Nine doors. Everybody through the same one # 1️⃣|2️⃣|3️⃣|4️⃣|5️⃣|6️⃣|7️⃣|8️⃣|9️⃣
Elijan el mismo planeta u objeto del cielo # Pick the same thing in the sky # 🌍|🌙|☀️|🪐|⭐|☄️|☁️|🌈|⚡
Se quedan en una isla. ¿Dónde duermen? # You're stuck on an island. Where do you sleep? # 🌴|⛺|🕳️|🏖️|🌋|🛶|🪨|🌳|🐢
Todos se ponen el mismo sombrero. ¿Cuál? # Everybody wears the same thing. What is it? # 👑|🎩|🧢|⛑️|👒|🎓|🪖|🕶️|🎀
Hay un ladrón. ¿Quién fue? # There's a thief. Who did it? # 🤡|👮|👩‍🍳|🧙|🤵|👵|🥷|👶|🤖
¿Dónde está escondido el tesoro? # Where is the treasure hidden? # 🏝️|🗻|🏰|⛵|🌋|🕳️|🌊|🌵|🗿
Elijan el mismo número de la suerte # Pick the same lucky charm # 🍀|⭐|🐞|🧲|🐇|🎲|🌈|🪙|🧿
¿Qué botón apretamos todos? # Which button do we all press? # 🔴|🔵|🟢|🟡|⚫|⚪|🟣|🟠|🟤`),
  trap: pair(`
Están jugando a las escondidas. ¿Dónde te escondes?|🛏️ Debajo de la cama|🚪 En el clóset|🚿 En la regadera|🪟 Detrás de la cortina|🌳 En el jardín # Hide and seek! Where do you hide?|🛏️ Under the bed|🚪 In the closet|🚿 In the shower|🪟 Behind the curtain|🌳 In the yard
Hay un dragón. ¿Qué camino tomas?|🌉 El puente|🌲 El bosque|🕳️ La cueva|🌊 El río|⛰️ La montaña # There's a dragon. Which way do you go?|🌉 The bridge|🌲 The forest|🕳️ The cave|🌊 The river|⛰️ The mountain
Una caja tiene una bomba. ¿Cuál abres?|🔴 Roja|🔵 Azul|🟢 Verde|🟡 Amarilla|🟣 Morada # One box has a bomb. Which do you open?|🔴 Red|🔵 Blue|🟢 Green|🟡 Yellow|🟣 Purple
El baño está ocupado. ¿Qué haces?|🚪 Tocar la puerta|😖 Aguantar|🏃 Ir con el vecino|🌳 El árbol|😭 Llorar # The bathroom is taken. What do you do?|🚪 Knock|😖 Hold it|🏃 Go next door|🌳 The tree|😭 Cry
El fantasma te busca. ¿Dónde duermes hoy?|🛋️ El sillón|🛁 La tina|🚗 El carro|🏠 Con la abuela|⛺ Una tienda # The ghost wants you. Where do you sleep?|🛋️ The couch|🛁 The tub|🚗 The car|🏠 At Grandma's|⛺ A tent
Queda un plato envenenado. ¿Qué comes?|🍕 Pizza|🍣 Sushi|🍗 Pollo|🥗 Ensalada|🍝 Pasta # One plate is poisoned. What do you eat?|🍕 Pizza|🍣 Sushi|🍗 Chicken|🥗 Salad|🍝 Pasta
El tiburón se acerca. ¿Dónde te subes?|🛶 La canoa|🪵 El tronco|🛟 El flotador|🐢 La tortuga|🏝️ La isla # A shark is coming. Where do you climb?|🛶 The canoe|🪵 The log|🛟 The ring|🐢 The turtle|🏝️ The island
Mamá pregunta quién rompió el florero. ¿A quién culpas?|🐶 Al perro|👶 Al bebé|👻 A un fantasma|💨 Al viento|🙋 A mí # Mom asks who broke the vase. Who do you blame?|🐶 The dog|👶 The baby|👻 A ghost|💨 The wind|🙋 Me
El piso es lava. ¿Dónde te subes?|🛋️ El sillón|🪑 La silla|🍽️ La mesa|🛏️ La cama|🧺 La ropa sucia # The floor is lava! Where do you jump?|🛋️ The couch|🪑 The chair|🍽️ The table|🛏️ The bed|🧺 The laundry
Hay un elevador que se cae. ¿A qué piso vas?|1️⃣ Uno|2️⃣ Dos|3️⃣ Tres|4️⃣ Cuatro|5️⃣ Cinco # One elevator stop is broken. Which floor?|1️⃣ One|2️⃣ Two|3️⃣ Three|4️⃣ Four|5️⃣ Five
La bruja regala dulces. ¿Cuál tomas?|🍬 El caramelo|🍭 La paleta|🍫 El chocolate|🍎 La manzana|🍪 La galleta # The witch offers treats. Which do you take?|🍬 The candy|🍭 The lollipop|🍫 The chocolate|🍎 The apple|🍪 The cookie
La policía pregunta. ¿Cuál es tu coartada?|😴 Dormía|🎬 En el cine|🏋️ En el gimnasio|👵 Con mi abuela|🚽 En el baño # The police ask. What's your alibi?|😴 Sleeping|🎬 At the movies|🏋️ At the gym|👵 With Grandma|🚽 In the bathroom
Hay toros sueltos. ¿De qué color te vistes?|🔴 Rojo|⚫ Negro|⚪ Blanco|🔵 Azul|🟡 Amarillo # The bulls are loose. What color do you wear?|🔴 Red|⚫ Black|⚪ White|🔵 Blue|🟡 Yellow
El cocodrilo tiene hambre. ¿Qué le das?|🍖 Carne|🐟 Pescado|👟 Mi zapato|🥦 Brócoli|📚 La tarea # The crocodile is hungry. What do you give it?|🍖 Meat|🐟 Fish|👟 My shoe|🥦 Broccoli|📚 Homework
Un asiento del cine tiene chicle. ¿Dónde te sientas?|⬅️ A la izquierda|➡️ A la derecha|⬆️ Adelante|⬇️ Atrás|⏺️ En medio # One movie seat has gum on it. Where do you sit?|⬅️ On the left|➡️ On the right|⬆️ In front|⬇️ In the back|⏺️ In the middle
El tren sale ya. ¿Qué vagón eliges?|🚂 El primero|🍽️ El comedor|🛏️ El de camas|📦 El de carga|🚪 El último # The train is leaving. Which car?|🚂 The first one|🍽️ The dining car|🛏️ The sleeper|📦 The cargo car|🚪 The last one
Una de estas llaves da toques. ¿Cuál agarras?|🥇 La dorada|🥈 La plateada|🥉 La de bronce|🗝️ La vieja|🔑 La nueva # One key gives a shock. Which do you grab?|🥇 The gold one|🥈 The silver one|🥉 The bronze one|🗝️ The old one|🔑 The new one
El maestro va a pasar a alguien. ¿Qué haces?|👀 Verlo a los ojos|📖 Fingir que leo|🙈 Esconderme|🤧 Toser|🙋 Levantar la mano # The teacher will call on someone. What do you do?|👀 Look at them|📖 Pretend to read|🙈 Hide|🤧 Cough|🙋 Raise my hand`),
  out: pair(`
Una desaparece para siempre|Pizza|Hamburguesa|Tacos|Sushi # One is gone forever|Pizza|Burgers|Tacos|Sushi
Uno se va de tu celular para siempre|WhatsApp|YouTube|TikTok|Instagram # One is deleted from your phone forever|WhatsApp|YouTube|TikTok|Instagram
Se acaba para siempre un postre|Helado|Pastel|Galletas|Chocolate # One dessert ends forever|Ice cream|Cake|Cookies|Chocolate
Se cancela una fiesta para siempre|Navidad|Año Nuevo|Halloween|Cumpleaños # One holiday is cancelled forever|Christmas|New Year|Halloween|Birthdays
Se borra una materia de la escuela|Matemáticas|Historia|Inglés|Educación física # One class is deleted from school|Math|History|Science|Gym
Uno se baja del barco|El payaso|El chef|El cantante|El doctor # One has to get off the boat|The clown|The chef|The singer|The doctor
Se va un superhéroe|Batman|Superman|Spider-Man|Iron Man # One superhero is gone|Batman|Superman|Spider-Man|Iron Man
Desaparece una bebida|Café|Refresco|Jugo|Leche # One drink disappears|Coffee|Soda|Juice|Milk
Se elimina un deporte|Futbol|Basquetbol|Beisbol|Tenis # One sport is eliminated|Soccer|Basketball|Baseball|Tennis
Un animal se muda a otro planeta|Mosquito|Cucaracha|Araña|Serpiente # One animal moves to another planet|Mosquitoes|Cockroaches|Spiders|Snakes
Se va un aparato de la casa|Tele|Refrigerador|Lavadora|Microondas # One machine leaves the house|TV|Fridge|Washer|Microwave
Se acaba una estación del año|Primavera|Verano|Otoño|Invierno # One season ends forever|Spring|Summer|Fall|Winter
Se borra un tipo de película|Terror|Comedia|Amor|Acción # One kind of movie is erased|Horror|Comedy|Romance|Action
Desaparece un desayuno|Huevos|Cereal|Hot cakes|Pan # One breakfast disappears|Eggs|Cereal|Pancakes|Toast
Se elimina un quehacer|Trastes|Baño|Barrer|Lavar ropa # One chore is eliminated|Dishes|Bathroom|Sweeping|Laundry
Una fruta deja de existir|Plátano|Manzana|Mango|Uvas # One fruit stops existing|Bananas|Apples|Mangoes|Grapes
Se apaga una música para siempre|Rock|Reggaetón|Salsa|Pop # One kind of music goes silent forever|Rock|Rap|Country|Pop
Se va un juego|Minecraft|Mario|Fortnite|Roblox # One video game is gone|Minecraft|Mario|Fortnite|Roblox
Desaparece un condimento|Kétchup|Mayonesa|Mostaza|Picante # One sauce disappears|Ketchup|Mayo|Mustard|Hot sauce
Se cancela un día de la semana|Lunes|Martes|Miércoles|Jueves # One day of the week is cancelled|Monday|Tuesday|Wednesday|Thursday
Una mascota se va de la casa|Perro|Gato|Loro|Pez # One pet leaves the house|Dog|Cat|Parrot|Fish
Desaparece un transporte|Avión|Carro|Tren|Bicicleta # One way to travel disappears|Planes|Cars|Trains|Bikes
Se acaba un antojo salado|Papitas|Palomitas|Nachos|Cacahuates # One salty snack ends|Chips|Popcorn|Nachos|Peanuts
Uno se queda sin silla|Shrek|El Grinch|Bob Esponja|Mario # One gets no chair|Shrek|The Grinch|SpongeBob|Mario`),
  pref: pair(`
Un viernes en la noche, {a} prefiere…|Salir|Ver una película|Dormir|Jugar # On a Friday night, {a} would rather…|Go out|Watch a movie|Sleep|Play games
Si {a} encuentra 100 dólares…|Los gasta|Los guarda|Los devuelve|Invita a todos # If {a} finds 100 dollars…|Spends it|Saves it|Returns it|Treats everyone
En una casa embrujada, {a}…|Va primero|Se esconde|Grita|No entra # In a haunted house, {a}…|Goes first|Hides|Screams|Won't go in
Cuando suena la alarma, {a}…|Se levanta|La apaga y se duerme|Se enoja|Ya estaba despierto # When the alarm rings, {a}…|Gets up|Turns it off and sleeps|Gets mad|Was already awake
En una fiesta, {a} está…|Bailando|Comiendo|Platicando|Queriendo irse # At a party, {a} is…|Dancing|Eating|Chatting|Wanting to leave
Si se pelean dos amigos, {a}…|Los separa|Graba todo|Se va|Se mete # If two friends fight, {a}…|Stops them|Films it|Leaves|Joins in
El villano que sería {a}|El genio malvado|El gracioso|El arrepentido|El elegante # The villain {a} would be|Evil genius|The funny one|The sorry one|The elegant one
En un viaje, {a} es quien…|Maneja|Duerme|Pone la música|Pregunta si ya llegamos # On a road trip, {a} is the one who…|Drives|Sleeps|Plays the music|Asks if we're there yet
Si {a} tuviera un día libre…|Playa|Cama|Compras|Videojuegos # On a day off, {a} picks…|Beach|Bed|Shopping|Video games
Cuando {a} se enoja…|Se calla|Grita|Se va|Come # When {a} gets mad…|Goes quiet|Yells|Walks away|Eats
En un examen difícil, {a}…|Adivina|Reza|Deja en blanco|Sí estudió # On a hard test, {a}…|Guesses|Prays|Leaves it blank|Actually studied
Si {a} fuera un animal…|Gato|Perro|León|Perezoso # If {a} were an animal…|Cat|Dog|Lion|Sloth
{a} llega a la cita…|Temprano|A tiempo|Tarde|Se le olvidó # {a} shows up…|Early|On time|Late|Forgot
En un apocalipsis zombi, {a}…|Lidera|Corre|Se esconde|Es zombi el día 1 # In a zombie apocalypse, {a}…|Leads|Runs|Hides|Is a zombie on day 1
Si le cae mal un regalo, {a}…|Finge que le gusta|Lo dice|Lo regala|Lo cambia # If {a} hates a gift…|Pretends to like it|Says so|Regifts it|Returns it
El celular de {a} casi siempre está…|Sin batería|Al 100|Perdido|En la mano # {a}'s phone is usually…|Dead|At 100|Lost|In hand
Si hay una araña, {a}…|La mata|La saca con cuidado|Grita|Se muda de casa # If there's a spider, {a}…|Kills it|Takes it outside|Screams|Moves out
En el equipo, {a} es…|El jefe|El chistoso|El que trabaja|El que desaparece # On a team, {a} is…|The boss|The funny one|The hard worker|The missing one
Para {a}, lo más importante es…|Familia|Dinero|Amigos|Comida # For {a}, the most important thing is…|Family|Money|Friends|Food
Si {a} gana la lotería…|Desaparece|Hace fiesta|Compra casa|Ayuda a todos # If {a} wins the lottery…|Disappears|Throws a party|Buys a house|Helps everyone
El superpoder que quiere {a}|Volar|Leer mentes|Ser invisible|Parar el tiempo # The superpower {a} wants|Flying|Reading minds|Invisibility|Stopping time
En el karaoke, {a}…|No suelta el micrófono|Canta bajito|Solo aplaude|Se va al baño # At karaoke, {a}…|Won't let go of the mic|Sings quietly|Just claps|Goes to the bathroom
Si {a} se pierde…|Usa el mapa|Pregunta|Sigue caminando|Llama a mamá # If {a} gets lost…|Uses the map|Asks someone|Keeps walking|Calls Mom
El secreto de {a}…|No lo cuenta|Lo cuenta a uno|Lo cuenta a todos|Ya lo olvidó # When {a} hears a secret…|Tells nobody|Tells one person|Tells everybody|Forgets it`),
};
