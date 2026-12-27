// prompt|answers the bots know, most obvious first. Written separately per language, not translated.
const split = (s) => s.trim().split("\n").map((l) => { const [q, ...a] = l.split("|"); return { q, a }; });
const en = `The first pizza topping you think of|pepperoni|cheese|mushroom|pineapple
A famous superhero|spider-man|batman|superman|iron man
Something you grab before leaving home|phone|keys|wallet|jacket
The best day of the week|saturday|friday|sunday
A pet that isn't a dog or a cat|fish|hamster|bird|rabbit
The worst chore|dishes|laundry|bathroom|trash
A fast food place|mcdonald's|burger king|taco bell|wendy's
Something you eat at the movies|popcorn|nachos|candy|soda
A color for a sports car|red|black|yellow|white
The hardest class at school|math|chemistry|physics|history
An animal you'd be scared to meet|shark|lion|bear|snake
Something yellow|banana|sun|lemon|taxi
A thing in every bathroom|toilet|mirror|soap|towel
The first app you open in the morning|instagram|tiktok|whatsapp|youtube
An ice cream flavor|vanilla|chocolate|strawberry|mint
Something people always lose|keys|phone|socks|airpods
A number from 1 to 10|7|5|3|8
A city everyone wants to visit|paris|new york|tokyo|rome
Something you find at the beach|sand|shell|crab|towel
A drink with breakfast|coffee|orange juice|milk|tea
The most annoying insect|mosquito|fly|cockroach|wasp
A job kids dream about|astronaut|youtuber|firefighter|doctor
Something you'd take to a desert island|water|knife|boat|phone
A sport with a ball|soccer|basketball|tennis|football
The perfect party snack|chips|pizza|wings|nachos
Something that wakes you up|alarm|mom|coffee|noise
An excuse for not doing homework|dog ate it|forgot|sick|no internet
A villain everyone knows|joker|darth vader|thanos|voldemort
Something you do when you're bored|phone|sleep|eat|tiktok
A Halloween costume|witch|ghost|vampire|pirate
A fruit you'd draw first|apple|banana|orange|grapes
Something very expensive|house|car|diamond|iphone
A famous soccer player|messi|ronaldo|mbappe|neymar
A singer everybody knows|taylor swift|bad bunny|michael jackson|drake
Something in a teacher's desk|pen|papers|stapler|phones
What aliens would steal first|cows|pizza|people|water
A word you say when you stub your toe|ouch|ow|damn|mom
The smelliest food|cheese|fish|onion|egg
A month you like|december|july|june|october
Something you'd buy with a million dollars|house|car|island|trip
A thing you're not allowed to do in class|sleep|phone|eat|talk
An animal that would be a bad roommate|skunk|elephant|monkey|bear
A sound that makes you nervous|siren|alarm|dentist drill|footsteps
Something grandma always has in her purse|candy|tissues|money|gum
A game the whole family plays|uno|monopoly|cards|bingo
Something you find on the fridge|magnets|photos|drawings|list
A thing dads always say|ask your mom|go to bed|no|turn off the lights
Something at every birthday|cake|balloons|candles|presents
A food for Thanksgiving|turkey|pie|mashed potatoes|stuffing
Something you do on vacation|swim|sleep|travel|take photos
A cartoon character|spongebob|mickey mouse|bugs bunny|bluey
A thing kids ask for at the store|candy|toys|chips|ice cream
Something you hear in the car|music|are we there yet|horn|radio
A gift nobody wants|socks|underwear|soap|calendar
Something you hide from your siblings|food|candy|money|phone
A smell that reminds you of home|food|coffee|cookies|laundry
Something you fight over with family|remote|bathroom|food|last slice
Something round|ball|earth|pizza|coin`;
const es = `El primer antojo que se te ocurre|tacos|pizza|papas|elote
Un superhéroe famoso|spider-man|batman|superman|iron man
Algo que agarras antes de salir de casa|celular|llaves|cartera|chamarra
El mejor día de la semana|sábado|viernes|domingo
Una mascota que no sea perro ni gato|pez|hámster|conejo|pájaro
El peor quehacer|lavar trastes|barrer|baño|lavar ropa
Una salsa o algo que pica|habanero|chile|valentina|chamoy
Algo que comes en el cine|palomitas|nachos|dulces|refresco
Un color para un carro deportivo|rojo|negro|amarillo|blanco
La materia más difícil|matemáticas|química|física|historia
Un animal que da miedo encontrarte|tiburón|león|serpiente|oso
Algo amarillo|plátano|sol|limón|pollito
Algo que hay en todos los baños|espejo|jabón|papel|toalla
La primera app que abres en la mañana|whatsapp|instagram|tiktok|youtube
Un sabor de helado|chocolate|vainilla|fresa|limón
Algo que siempre se pierde|llaves|calcetines|control|celular
Un número del 1 al 10|7|5|3|8
Una ciudad que todos quieren conocer|parís|nueva york|tokio|roma
Algo que hay en la playa|arena|conchas|cangrejo|sombrilla
Algo que se toma en el desayuno|café|leche|jugo|chocolate
El insecto más molesto|mosquito|mosca|cucaracha|avispa
Un trabajo que sueñan los niños|astronauta|youtuber|bombero|futbolista
Algo que llevarías a una isla desierta|agua|cuchillo|celular|barco
Un deporte con pelota|futbol|basquetbol|tenis|voleibol
Lo que nunca falta en una fiesta|música|comida|refresco|pastel
Algo que te despierta|alarma|mi mamá|ruido|el perro
Un pretexto para no hacer la tarea|se me olvidó|estaba enfermo|no había internet|el perro
Un villano que todos conocen|joker|thanos|darth vader|voldemort
Algo que haces cuando te aburres|dormir|comer|celular|tiktok
Un disfraz|bruja|vampiro|fantasma|calavera
La fruta que dibujarías primero|manzana|plátano|naranja|uvas
Algo carísimo|casa|carro|diamante|iphone
Un futbolista famoso|messi|cristiano|mbappé|neymar
Un cantante que todos conocen|bad bunny|shakira|luis miguel|peso pluma
Algo que dicen todas las mamás|ya voy|ponte suéter|recoge tu cuarto|porque lo digo yo
Lo primero que robarían los extraterrestres|vacas|tacos|agua|gente
Lo que gritas cuando te pegas en el dedo chiquito|ay|auch|mamá|no
La comida que más huele|pescado|queso|cebolla|huevo
Tu mes favorito|diciembre|julio|septiembre|octubre
Algo que comprarías con un millón|casa|carro|viaje|isla
Algo prohibido en clase|dormir|celular|comer|hablar
Un animal que sería mal compañero de cuarto|zorrillo|elefante|chango|oso
Un relleno de tamal|verde|rajas|mole|dulce
Algo que la abuela siempre trae en la bolsa|dulces|dinero|pañuelos|chicles
Un juego para toda la familia|lotería|uno|dominó|cartas
Algo que hay en el refri|leche|huevos|salsa|imanes
Algo que dicen todos los papás|pregúntale a tu mamá|no|ya duérmete|apaga la luz
Lo que nunca falta en un cumpleaños|pastel|piñata|globos|velas
Una comida de Navidad|tamales|pavo|ponche|pozole
Algo que se hace en vacaciones|nadar|dormir|viajar|tomar fotos
Un personaje de caricatura|bob esponja|mickey mouse|goku|bluey
Algo que piden los niños en la tienda|dulces|juguetes|papitas|helado
Algo que se oye en el carro|música|ya llegamos|claxon|radio
Un regalo que nadie quiere|calcetines|calzones|jabón|calendario
Algo que escondes de tus hermanos|comida|dulces|dinero|celular
Un olor que te recuerda a tu casa|comida|café|tortillas|suavizante
Algo por lo que se pelea la familia|control|baño|comida|último taco
Algo redondo|pelota|tierra|pizza|moneda`;
// Here {a} is one of the players. Everyone guesses what {a} will write.
const starEn = `{a}'s favorite food|pizza|tacos|burger
{a}'s dream vacation|beach|paris|japan
What {a} does first after waking up|phone|sleep more|bathroom
{a}'s biggest fear|spiders|heights|the dark
The app {a} uses the most|tiktok|instagram|youtube
What {a} would do with a million dollars|house|car|travel
{a}'s favorite color|blue|black|red
The animal that is most like {a}|dog|cat|monkey
{a}'s perfect Saturday|sleep|party|games
What {a} would be famous for|singing|comedy|sports
The food {a} can't stand|onion|broccoli|fish
What {a} always forgets|keys|homework|charger
{a}'s favorite season|summer|winter|fall
{a}'s secret talent|dancing|singing|sleeping
The superpower {a} would choose|fly|invisible|teleport
What {a} orders to drink|water|coke|coffee
What makes {a} laugh the most|memes|jokes|people falling
{a}'s dream job|doctor|artist|boss
What {a} would save from a fire|phone|pet|family
What {a} spends too much money on|food|clothes|games
The music {a} listens to|pop|reggaeton|rap
What makes {a} mad|noise|hunger|waiting`;
const starEs = `La comida favorita de {a}|tacos|pizza|hamburguesa
Las vacaciones soñadas de {a}|playa|japón|parís
Lo primero que hace {a} al despertar|celular|dormir más|baño
El mayor miedo de {a}|arañas|alturas|la oscuridad
La app que más usa {a}|tiktok|instagram|whatsapp
Lo que haría {a} con un millón|casa|carro|viajar
El color favorito de {a}|azul|negro|rojo
El animal que más se parece a {a}|perro|gato|chango
El sábado perfecto de {a}|dormir|fiesta|jugar
Lo que haría {a} para volverse viral|bailar|cantar|una broma
La comida que {a} no soporta|cebolla|brócoli|pescado
Lo que siempre se le olvida a {a}|llaves|tarea|cargador
La época del año favorita de {a}|verano|navidad|invierno
El talento secreto de {a}|bailar|cantar|dormir
El superpoder que elegiría {a}|volar|invisible|teletransportarse
Lo que pide {a} de tomar|agua|coca|café
Lo que más le da risa a {a}|memes|chistes|caídas
El trabajo soñado de {a}|doctor|artista|jefe
Lo que {a} salvaría de un incendio|celular|mascota|familia
En lo que {a} gasta de más|comida|ropa|juegos
La música que escucha {a}|reggaetón|pop|corridos
Lo que hace enojar a {a}|ruido|hambre|esperar`;
export const PROMPTS = { en: split(en), es: split(es) }, STAR = { en: split(starEn), es: split(starEs) };

// The rounds you tap instead of type.
const thisEn = `Beach|mountains
Dogs|cats
Pizza|tacos
Summer|winter
Morning|night
Sweet|salty
Movie at home|movie theater
Coffee|chocolate
Shower at night|shower in the morning
Call|text
Pool|ocean
Read the future|change the past
Cook|wash the dishes
Window seat|aisle seat
Cake|ice cream
Big party|small dinner
Fly|be invisible
No phone for a week|no music for a week
Ketchup|hot sauce
Travel to space|travel under the sea
Dance in public|sing in public
Christmas|birthday
Pancakes|waffles
Grandma's food|restaurant food`;
const thisEs = `Playa|montaña
Perros|gatos
Pizza|tacos
Calor|frío
Mañana|noche
Dulce|salado
Película en casa|ir al cine
Café|chocolate
Bañarse en la noche|bañarse en la mañana
Llamar|mandar mensaje
Alberca|mar
Ver el futuro|cambiar el pasado
Cocinar|lavar los trastes
Ventana|pasillo
Pastel|helado
Fiesta grande|cena chiquita
Volar|ser invisible
Una semana sin celular|una semana sin música
Salsa verde|salsa roja
Viajar al espacio|viajar al fondo del mar
Bailar en público|cantar en público
Navidad|cumpleaños
Maíz|harina
Comida de la abuela|comida de restaurante`;
const emoEn = `Monday morning|😴|😭|🤬|☕|🧟|😎
The family group chat|😂|🙏|🌹|🔥|🤯|🙈
When food finally arrives|🤤|🥳|😍|🏃|😭|🙏
Your brain in math class|🤯|😴|🧮|🔥|🐒|😎
Dad when you touch the thermostat|😡|🥵|🥶|👀|💸|🤬
Grandma seeing you skinny|🍲|😱|😭|❤️|🙏|👀
The day after a party|🤢|😴|🧹|🥳|💀|☕
Finding money in your pocket|🤑|🥳|😱|🕺|🙏|😎
Someone eats your leftovers|😡|😭|🔪|💔|😱|🙃
The best thing about Christmas|🎁|🍗|👨‍👩‍👧|🎄|😴|❄️
Your dancing|🕺|🤖|🐔|🔥|🙈|💀
When the wifi goes out|😱|😭|📖|🤬|💀|🚶
Someone says "we need to talk"|😰|🏃|💀|👀|😭|🙃
Mom when she's on the phone|🤣|🗣️|🤫|🚶|😱|☕
Your bedroom right now|🗑️|✨|🌪️|🐷|💣|🛏️
Taking a family photo|📸|😁|🙄|😑|🤪|😭
Waiting at the doctor|😰|😴|💉|📱|😭|💀
The last day of school|🥳|😭|🏖️|🔥|🕺|😴`;
const emoEs = `El lunes en la mañana|😴|😭|🤬|☕|🧟|😎
El grupo de la familia|😂|🙏|🌹|🔥|🤯|🙈
Cuando por fin llega la comida|🤤|🥳|😍|🏃|😭|🙏
Tu cerebro en matemáticas|🤯|😴|🧮|🔥|🐒|😎
Tu mamá cuando dejas la luz prendida|😡|💡|🩴|👀|💸|🤬
La abuela cuando dices que ya no tienes hambre|🍲|😱|😭|❤️|🙏|👀
El día después de la fiesta|🤢|😴|🧹|🥳|💀|☕
Encontrar dinero en el pantalón|🤑|🥳|😱|🕺|🙏|😎
Alguien se comió lo que guardaste|😡|😭|🔪|💔|😱|🙃
Lo mejor de la Navidad|🎁|🫔|👨‍👩‍👧|🎄|😴|❄️
Tu forma de bailar|🕺|🤖|🐔|🔥|🙈|💀
Cuando se va el internet|😱|😭|📖|🤬|💀|🚶
Alguien dice "tenemos que hablar"|😰|🏃|💀|👀|😭|🙃
Tu mamá hablando por teléfono|🤣|🗣️|🤫|🚶|😱|☕
Tu cuarto en este momento|🗑️|✨|🌪️|🐷|💣|🛏️
La foto familiar|📸|😁|🙄|😑|🤪|😭
Esperando al doctor|😰|😴|💉|📱|😭|💀
El último día de clases|🥳|😭|🏖️|🔥|🕺|😴`;
const whoEn = `Who falls asleep first during a movie?
Who would survive a zombie apocalypse?
Who takes the longest to get ready?
Who would eat the last slice without asking?
Who would get lost with a map?
Who laughs at the worst moment?
Who would win a dance battle?
Who sends the most messages?
Who would talk their way out of a ticket?
Who is the most competitive?
Who would adopt ten pets?
Who burns the food?
Who sings the loudest in the car?
Who would become famous by accident?
Who always arrives late?
Who cries during movies?
Who would spend a million in one day?
Who tells the worst jokes?
Who would be president?
Who can't keep a secret?
Who is most likely to befriend a stranger?
Who would scream the loudest in a haunted house?
Who gives the best hugs?
Who would cheat at board games?`;
const whoEs = `¿Quién se duerme primero viendo una película?
¿Quién sobreviviría a los zombis?
¿Quién tarda más en arreglarse?
¿Quién se comería el último taco sin preguntar?
¿Quién se perdería hasta con mapa?
¿Quién se ríe en el peor momento?
¿Quién ganaría un duelo de baile?
¿Quién manda más mensajes?
¿Quién se salvaría de una multa hablando?
¿Quién es más competitivo?
¿Quién adoptaría diez mascotas?
¿A quién se le quema la comida?
¿Quién canta más fuerte en el carro?
¿Quién se haría famoso por accidente?
¿Quién siempre llega tarde?
¿Quién llora con las películas?
¿Quién gastaría un millón en un día?
¿Quién cuenta los peores chistes?
¿Quién llegaría a la presidencia?
¿Quién no puede guardar un secreto?
¿Quién se haría amigo de un desconocido?
¿Quién gritaría más en una casa embrujada?
¿Quién da los mejores abrazos?
¿Quién haría trampa en un juego de mesa?`;
const numEn = `How good is pineapple on pizza?
How scary are spiders?
How important is breakfast?
How well does this group cook?
How loud is this family?
How much do you trust the weather app?
How good is it to nap after eating?
How weird is it to talk to pets?
How bad is it to arrive 20 minutes late?
How likely is it that aliens exist?
How fun is it to clean the house?
How many percent of the day do you spend on your phone?
How brave is this group?
How good is cold pizza for breakfast?
How well would we survive on a desert island?
How bad is it to double dip?
How good are we at keeping secrets?
How hard is it to wake up early?`;
const numEs = `¿Qué tan buena es la pizza con piña?
¿Qué tanto miedo dan las arañas?
¿Qué tan importante es el desayuno?
¿Qué tan bien cocina este grupo?
¿Qué tan ruidosa es esta familia?
¿Qué tanto le crees al pronóstico del clima?
¿Qué tan rica es la siesta después de comer?
¿Qué tan raro es hablar con las mascotas?
¿Qué tan malo es llegar 20 minutos tarde?
¿Qué tan probable es que existan los extraterrestres?
¿Qué tan divertido es limpiar la casa?
¿Qué porcentaje del día pasas en el celular?
¿Qué tan valiente es este grupo?
¿Qué tan buenos son los tacos recalentados?
¿Qué tan bien sobreviviríamos en una isla desierta?
¿Qué tan malo es chupar la cuchara y volver a servir?
¿Qué tan buenos somos para guardar secretos?
¿Qué tan difícil es levantarse temprano?`;
const two = (s, f) => split(s).map(({ q, a }) => ({ q: f(q, a[0]), a: [q, a[0][0].toUpperCase() + a[0].slice(1)] }));
export const TAP = {
  this: { en: two(thisEn, (x, y) => `${x} or ${y}?`), es: two(thisEs, (x, y) => `¿${x} o ${y}?`) },
  emoji: { en: split(emoEn), es: split(emoEs) }, who: { en: split(whoEn), es: split(whoEs) }, number: { en: split(numEn), es: split(numEs) },
};
