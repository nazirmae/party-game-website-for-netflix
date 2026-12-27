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
