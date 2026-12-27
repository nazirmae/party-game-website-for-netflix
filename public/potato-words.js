// Each line: prompt | answers the bots know. The two lists are written separately, not translated.
const en = `Name a pizza topping|pepperoni|mushroom|ham|pineapple|onion|bacon|olive|corn
Something at the beach|towel|umbrella|sand|crab|cooler|wave|bucket|seagull
An animal with four legs|dog|cat|horse|cow|elephant|goat|lion|turtle
Something in a backpack|pencil|book|charger|laptop|notebook|gum|calculator|water
A fruit|apple|banana|mango|grape|kiwi|papaya|melon|orange
Something that's cold|ice|winter|milk|freezer|penguin|popsicle|my ex|the pool
A thing you do in the shower|sing|cry|think|wash hair|shave|dance|hide
Something people lie about|age|money|height|homework|weight|being late|reading the book
A kind of candy|gummy bear|lollipop|chocolate|caramel|licorice|cotton candy|gum
Something in a kitchen|oven|fork|plate|pan|fridge|toaster|blender|cup
A sport|soccer|tennis|boxing|golf|karate|baseball|hockey|volleyball
A superhero or villain|batman|hulk|thor|joker|iron man|loki|robin
Something you'd bring to a party|cake|balloon|chip|music|ice|gift|friend|pizza
Something that smells bad|garbage|onion|feet|fart|old milk|gym bag|wet dog
A job|doctor|teacher|chef|pilot|farmer|actor|plumber|nurse
Something with wheels|car|bike|truck|train|wagon|cart|taxi
A reason to be late|traffic|alarm|flat tire|the dog|rain|hair|the train
Something you find under a bed|monster|dirt|shoe|old toy|dirty laundry|coin|the cat
Something at a school|teacher|bell|locker|cafeteria|board|detention|homework|gym
A breakfast food|egg|bacon|cereal|pancake|waffle|bagel|toast|yogurt
Something you'd hate to step on|lego|nail|gum|poop|broken bottle|bee|cat tail
A color|red|blue|green|yellow|pink|purple|orange|black
Something round|ball|coin|pizza|wheel|moon|planet|button|donut
Something you wear|hat|coat|belt|boot|tie|jacket|glove
Something scary|clown|ghost|the dark|exam|dentist|spider|height|zombie
A thing people collect|coin|card|toy|record|doll|comic|rock
Something in the sky|cloud|bird|plane|moon|rainbow|kite|drone
Something you shout at a game|goal|go|run|defend|foul|come on|boo
An ice cream flavor|vanilla|chocolate|mint|mango|cookie dough|caramel|coffee
Something at the airport|pilot|plane|gate|luggage|coffee|delay|the line
A country|mexico|canada|japan|brazil|italy|india|egypt|peru
Something you do on a phone|text|call|play|record|google|take a photo|buy`;
const es = `Un antojito mexicano|taco|quesadilla|sope|elote|tamal|gordita|flauta|pambazo
Algo que hay en la playa|arena|toalla|cangrejo|palmera|ola|hielera|balon|gaviota
Un animal de cuatro patas|perro|gato|caballo|vaca|elefante|chivo|burro|tortuga
Algo que llevas en la mochila|cuaderno|pluma|cargador|libro|goma|agua|regla
Una fruta|manzana|mango|uva|papaya|kiwi|guayaba|naranja|tuna
Algo que está frío|hielo|nieve|refri|el agua|paleta|helado|mi ex|invierno
Algo que haces en la regadera|cantar|llorar|bailar|lavar el pelo|gritar|dormir
Algo sobre lo que la gente miente|la edad|el dinero|la tarea|el novio|la altura|el examen
Un dulce|paleta|chicle|mazapan|chocolate|tamarindo|caramelo|cocada
Algo que hay en la cocina|olla|comal|cuchara|horno|plato|refri|licuadora|tenedor
Un deporte|futbol|box|tenis|natacion|karate|golf|voleibol
Un superhéroe o villano|batman|hulk|thor|guason|loki|robin|el chapulin
Algo que llevas a una fiesta|pastel|globo|refresco|hielo|regalo|botana|musica
Algo que huele mal|basura|pie|pedo|huevo podrido|cebolla|perro mojado|drenaje
Un trabajo|doctor|chef|piloto|plomero|actor|enfermera|albañil
Algo con ruedas|carro|bici|tren|patineta|moto|carretilla|taxi
Un pretexto para llegar tarde|el trafico|la alarma|la lluvia|el camion|me dormi|el perro
Algo debajo de la cama|zapato|polvo|chancla|juguete|moneda|el gato|el coco
Algo que hay en la escuela|recreo|maestra|pizarron|tarea|cafeteria|director|banca
Algo que desayunas|huevo|chilaquil|cereal|pan|avena|tamal|yogur|licuado
Algo que dice tu mamá|ya voy|la chancla|ponte el sueter|a comer|te lo dije|apagale|ven aca
Un color|rojo|azul|verde|amarillo|morado|negro|blanco|naranja
Algo redondo|pelota|moneda|pizza|rueda|luna|dona|tortilla|boton
Algo que te pones|gorra|cinturon|bota|chamarra|corbata|guante|reloj
Algo que da miedo|payaso|fantasma|la llorona|araña|el examen|dentista|zombi
Algo que hay en una quinceañera|vestido|vals|pastel|chambelan|corona|brindis|dj
Algo que ves en el cielo|nube|luna|avion|pajaro|cometa|dron|globo
Algo que gritas en un partido|gol|corre|falta|penal|arbitro vendido|vamo
Un sabor de helado|vainilla|chocolate|limon|mango|nuez|coco|menta
Una bebida|agua|horchata|jamaica|cafe|leche|champurrado|limonada
Un país|mexico|canada|peru|brasil|italia|japon|colombia|cuba
Algo que haces en el celular|llamar|jugar|grabar|chatear|ver video|comprar|tomar foto`;
const parse = (s) => s.split("\n").map((l) => { const [q, ...a] = l.split("|"); return { q, a }; });
export const WORDS = { en: parse(en), es: parse(es) };
