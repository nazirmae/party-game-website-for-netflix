// Apagón: the stories. "español|english" everywhere. Effects: f food, b batteries, d tunnel, s stars for everybody.
const eff = (s) => Object.fromEntries([...s.matchAll(/([fbds])([+-]\d+)/g)].map((m) => [m[1], +m[2]]));
const lines = (s) => s.trim().split("\n").map((l) => l.split(";").map((x) => x.trim()));
// emoji; question; choice A; what happens; effect; choice B; what happens; effect
export const DILEMMAS = lines(`
🐔;Hay una gallina en la escalera. Nadie sabe de quién es.|There's a chicken on the stairs. Nobody knows whose it is.;Hacer sopa|Make soup;Era de Doña Cuca. Pero qué rica la sopa.|It was Doña Cuca's. But what a soup.;f+4 s-1;Adoptarla|Adopt it;¡Pone tres huevos al día!|It lays three eggs a day!;f+2 s+1
🧊;El congelador se está descongelando.|The freezer is melting.;Comerlo todo hoy|Eat it all today;Fiesta de helado. Dolor de barriga general.|Ice cream party. Everybody's belly hurts.;f+2 s+1;Salar la carne|Salt the meat;Como hacía el abuelo. ¡Aguanta días!|Just like grandpa did. It lasts for days!;f+4
📻;Un radio viejo empieza a hablar solo.|An old radio starts talking by itself.;Escucharlo|Listen to it;¡Dice por dónde camina el guardia!|It says where the guard walks!;d+3 b-1;Sacarle las pilas|Take its batteries;Silencio. Y dos pilas buenas.|Silence. And two good batteries.;b+3
🧓;El vecino del quinto cambia comida por chismes.|The fifth-floor neighbor trades food for gossip.;Contarle un chisme|Tell him some gossip;¡Pagó con arroz y frijoles!|He paid in rice and beans!;f+4;Negarse|Refuse;Ahora el chisme es sobre ustedes.|Now the gossip is about you.;s-1 b+1
🕯️;Encuentran una caja de velas de santos.|You find a box of saint candles.;Prenderlas|Light them;Hermoso. Y se quemó una cortina.|Beautiful. And a curtain burned.;b+4 f-1;Dejarlas en paz|Leave them alone;Los santos lo agradecen.|The saints thank you.;s+1
🚿;Vuelve el agua por diez minutos.|The water is back for ten minutes.;Bañarse|Take showers;Por fin. El edificio huele mejor.|Finally. The building smells better.;s+2;Llenar cubetas|Fill buckets;Cubetas, ollas y hasta los zapatos.|Buckets, pots and even the shoes.;f+3
🛠️;El plomero dice que sabe de túneles.|The plumber says he knows about tunnels.;Pagarle con comida|Pay him with food;¡Es un genio de la pala!|He's a genius with a shovel!;d+4 f-3;Hacerlo gratis|Do it yourselves;Rompieron un tubo. Pero avanzaron.|You broke a pipe. But you moved forward.;d+1
🐕;Un perro ladra cada vez que cavan.|A dog barks every time you dig.;Darle comida|Feed it;Ahora cava con ustedes.|Now it digs with you.;f-2 d+3;Ladrarle también|Bark back;Se asustó. Y se mudó.|It got scared. And moved out.;d+1
📱;Un celular tiene 1% de batería.|A phone has 1% battery left.;Llamar a emergencias|Call for help;“Su llamada es muy importante…”|“Your call is very important to us…”;s-1;Llamar a mamá|Call mom;¡Mamá mandó comida con el primo!|Mom sent food with a cousin!;f+4
👵;Doña Cuca quiere hacer una noche de dominó.|Doña Cuca wants a domino night.;Jugar|Play;Ganó ella. Otra vez. Pero qué risa.|She won. Again. But what a laugh.;s+2 b-1;Aprovechar para cavar|Use the time to dig;Con los gritos nadie oyó la pala.|Nobody heard the shovel over the shouting.;d+3
🥫;Una lata sin etiqueta. ¿La abren?|A can with no label. Open it?;Abrirla|Open it;¡Melocotones en almíbar!|Peaches in syrup!;f+3;Cambiarla|Trade it;Les dieron pilas. El vecino recibió comida de gato.|You got batteries. The neighbor got cat food.;b+3
🚪;Hay una puerta que nadie había visto.|There's a door nobody ever noticed.;Abrirla|Open it;Un cuarto lleno de palas. ¡Qué suerte!|A room full of shovels. How lucky!;d+4;Clavarla|Nail it shut;Algo tocó del otro lado. Mejor así.|Something knocked from the other side. Better this way.;s+1
🎂;Alguien cumple años hoy.|It's somebody's birthday today.;Hacer pastel|Bake a cake;Pastel de galletas y amor.|A cake made of crackers and love.;f-2 s+2;Fingir que no saben|Pretend not to know;Lloró en el tanque de agua.|They cried inside the water tank.;s-1 f+1
🔌;El electricista del barrio ofrece robar luz del hospital.|The local electrician offers to steal power from city hall.;Sí|Yes;Luz por una hora. Y una chispa muy grande.|Light for an hour. And one very big spark.;b+4 d-1;No|No;Hicieron lo correcto. A oscuras.|You did the right thing. In the dark.;s+1
🐀;Las ratas también están cavando un túnel.|The rats are digging a tunnel too.;Hacer un trato|Make a deal;Ellas cavan, ustedes pagan en queso.|They dig, you pay in cheese.;d+4 f-2;Seguirlas|Follow them;¡Guardaban pilas! Nadie sabe por qué.|They were hoarding batteries! Nobody knows why.;b+3
💃;El vecino quiere poner música con la batería del carro.|A neighbor wants to play music off his car battery.;¡Fiesta!|Party!;Se bailó hasta las cuatro.|You danced until four.;s+2 b-2;Quedarse la batería|Keep the battery;Se enojó. Pero hay luz.|He's mad. But there's light.;b+4 s-1
🧳;Encuentran una maleta con candado.|You find a locked suitcase.;Romper el candado|Break the lock;Era del guardia. ¡Un mapa del edificio!|It was the guard's. A map of the building!;d+3;Venderla|Sell it;Tres libras de arroz. Buen negocio.|Three pounds of rice. Good deal.;f+3
🌧️;Viene una tormenta.|A storm is coming.;Recoger agua|Collect water;Agua para toda la semana.|Water for the whole week.;f+3;Cavar con el ruido|Dig under the noise;Los truenos taparon todo. ¡Un gran día!|The thunder covered everything. A great day!;d+3 f-1
👻;Se oyen pasos en el sótano.|You hear footsteps in the basement.;Bajar a mirar|Go down and look;Era el primo Yoel. Traía comida.|It was cousin Yoel. He brought food.;f+3;Rezar|Pray;Los pasos se fueron. O se sentaron.|The footsteps left. Or sat down.;s+1
🍳;Solo queda gas para cocinar una vez.|There's only gas left to cook once.;Frijoles para todos|Beans for everybody;Comida sí. Aire fresco no.|Food, yes. Fresh air, no.;f+4 s-1;Café|Coffee;Cafecito: ahora cavan el doble.|Cafecito: now everybody digs twice as fast.;d+3
🎩;Un mago vive en el tercero.|A magician lives on the third floor.;Pedirle ayuda|Ask for help;Desapareció… con dos latas.|He disappeared… with two cans.;f-2 s+1;Revisar su sombrero|Search his hat;Un conejo, nueve pilas y una paloma.|A rabbit, some batteries and a dove.;b+3
🚁;Pasa un helicóptero.|A helicopter flies by.;Hacer señas|Wave at it;Tiró una caja de comida. ¡Y un paraguas!|It dropped a box of food. And an umbrella!;f+4 b-1;Esconderse|Hide;Era el guardia tomando fotos.|It was the guard taking photos.;d+2
📦;Llega un paquete para otro edificio.|A package arrives for another building.;Abrirlo|Open it;¡Una pala eléctrica! Sin electricidad.|An electric shovel! Without electricity.;d+1 b+1;Devolverlo|Return it;Les dieron las gracias con croquetas.|They thanked you with croquettes.;f+3 s+1
🐐;Un chivo se metió en el elevador.|A goat got into the elevator.;Sacarlo|Get it out;Se comió la lista de turnos.|It ate the chore list.;s+1;Ponerlo a cavar|Make it dig;No cava. Pero asusta al guardia.|It won't dig. But it scares the guard.;d+2
🧴;Alguien usó todo el jabón.|Someone used up all the soap.;Buscar al culpable|Find out who;Pasaron el día gritando.|You spent the whole day shouting.;s-1;Cambiar pilas por jabón|Trade batteries for soap;Huelen a gloria.|You smell like heaven.;b-1 s+2
🛗;Doña Cuca se quedó en el elevador.|Doña Cuca is stuck in the elevator.;Sacarla ya|Get her out now;Les dio su arroz con pollo.|She gave you her arroz con pollo.;f+3 b-1;Más tarde|Later;Salió sola. Y está furiosa.|She got out by herself. She is furious.;s-1 d+1
🎣;Hay peces en el sótano inundado.|There are fish in the flooded basement.;Pescar|Go fishing;¡Pescado frito para todos!|Fried fish for everybody!;f+4;Vaciar el agua|Drain the water;El túnel quedó seco y firme.|The tunnel is dry and solid.;d+3
💍;Dos vecinos quieren casarse hoy.|Two neighbors want to get married today.;Hacer la boda|Throw the wedding;Todo el mundo lloró. Se acabó la comida.|Everybody cried. The food is gone.;s+3 f-3;Después del apagón|After the blackout;Se pelearon. Mejor así.|They broke up. Better this way.;b+1
🧱;La pared del sótano suena hueca.|The basement wall sounds hollow.;Tumbarla|Knock it down;¡Un atajo! Y la cocina de alguien.|A shortcut! And somebody's kitchen.;d+4 s-1;Dibujarle una ventana|Draw a window on it;Quedó linda. Sube el ánimo.|It looks nice. Spirits are up.;s+2
🍌;Llega un camión de plátanos sin chofer.|A truck of plantains arrives with no driver.;Bajar los plátanos|Unload the plantains;Tostones por la mañana, tarde y noche.|Tostones morning, noon and night.;f+5 s-1;Buscar pilas en la cabina|Look for batteries in the cab;¡Y una linterna!|And a flashlight!;b+4`).map(([e, q, a, ra, ea, b, rb, eb]) => ({ e, q, o: [{ t: a, r: ra, x: eff(ea) }, { t: b, r: rb, x: eff(eb) }] }));
// Things that go bump in the night. The last field says when: "dark" needs no batteries left.
export const NIGHTS = lines(`
🦝;Un mapache se llevó una lata. Dejó un recibo.|A raccoon took a can. It left a receipt.;f-1
👽;Una luz verde pasó por el techo. Nadie habla de eso.|A green light passed over the roof. Nobody talks about it.;b+1
🎺;Alguien tocó la trompeta a las tres. No fue nadie.|Somebody played the trumpet at three. It was nobody.;s+0
🦇;Un murciélago entró a la cocina y salió decepcionado.|A bat flew into the kitchen and left disappointed.;s+0
🥖;El panadero dejó pan en la puerta.|The baker left bread at the door.;f+2
🔋;Aparecieron pilas dentro del control de la tele.|There were batteries inside the TV remote.;b+2
🪨;El piso del túnel cedió. ¡Más camino!|The tunnel floor gave way. More progress!;d+1
💧;Se filtró agua en el túnel.|Water leaked into the tunnel.;d-1
😴;Todos durmieron ocho horas. Un milagro.|Everybody slept eight hours. A miracle.;s+1
🐈;El gato del sexto juzgó a todos en silencio.|The sixth-floor cat judged everybody in silence.;s+0
📺;La tele se prendió sola. Daban la novela.|The TV turned on by itself. A soap opera was on.;s+1
🎈;Un globo con cara flotó por el pasillo.|A balloon with a face floated down the hallway.;s+0
🧦;Desaparecieron todos los calcetines izquierdos.|All the left socks disappeared.;s+0
🍕;Llegó una pizza pedida hace tres semanas.|A pizza ordered three weeks ago arrived.;f+2
🐜;Las hormigas hicieron una fila muy organizada. Con el azúcar.|The ants made a very organized line. With the sugar.;f-1
🕰️;El reloj parado dio las doce. Trece veces.|The broken clock struck twelve. Thirteen times.;s+0
👢;El guardia perdió una bota en el túnel. Casi.|The guard lost a boot in the tunnel. Close call.;d-1
🌕;Luna llena: no hizo falta linterna.|Full moon: no flashlight needed.;b+1`).map(([e, t, x]) => ({ e, t, x: eff(x) }));
// Who you are in this building: a job (with a small talent), a problem, and something you carry.
export const JOBS = lines(`
👩‍⚕️;Doctora|Doctor;spy
👨‍🍳;Chef|Chef;food
🔌;Electricista|Electrician;batt
⛏️;Minero|Miner;dig
💇;Peluquera|Hairdresser;spy
🥷;Mago de cumpleaños|Birthday magician;steal
🚕;Taxista|Taxi driver;batt
👮;Guardia de discoteca|Nightclub bouncer;dig
🧑‍🌾;Vendedor de mangos|Mango seller;food
🎤;Cantante de bodas|Wedding singer;steal
🧑‍🏫;Maestra de kínder|Kindergarten teacher;spy
🏗️;Albañil|Bricklayer;dig
🎣;Pescador|Fisher;food
🔧;Mecánico|Mechanic;batt
🧙;Vidente de internet|Online fortune teller;spy
🎲;Campeón de dominó|Domino champion;steal
🏋️;Entrenador de gimnasio|Gym trainer;dig
🥖;Panadera|Baker;food
📺;Actor de telenovela|Soap opera actor;steal
💻;Técnico de computadoras|Computer repair person;batt`).map(([e, n, p]) => ({ e, n, p }));
export const FLAWS = `que se desmaya si ve sangre|who faints at the sight of blood;que solo sabe hacer arroz|who can only make rice;que le tiene miedo a la oscuridad|who's afraid of the dark;que habla dormido|who talks in their sleep;que ronca como un camión|who snores like a truck;que siempre llega tarde|who's always late;que llora con los comerciales|who cries at commercials;que no guarda secretos|who can't keep a secret;que se pierde en su propia casa|who gets lost at home;alérgico al trabajo|who is allergic to work;que se ríe en los velorios|who laughs at funerals;que discute con las plantas|who argues with plants;que nunca devuelve nada|who never gives anything back;que cree que es primo de un famoso|who claims to have a famous cousin;que solo come plátano|who only eats plantains;que canta cuando se pone nervioso|who sings when nervous;que le debe dinero a todos|who owes everybody money;que no sabe nadar ni flotar|who can't swim or float;que estudió por videos|who learned it all from videos;que estornuda cada tres minutos|who sneezes every three minutes;que da consejos que nadie pidió|who gives advice nobody asked for;que mintió en su currículum|who lied on their résumé;que hace trampa en todo|who cheats at everything;que no se ha bañado desde el lunes|who hasn't showered since Monday`.split(";");
export const CARRY = `🐓 una gallina viva|🐓 a live chicken;🪇 dos maracas|🪇 two maracas;🧴 un Vaporub|🧴 a jar of Vicks;🪑 una silla plástica|🪑 a plastic chair;🎂 medio pastel|🎂 half a cake;🧲 un imán enorme|🧲 a giant magnet;🩴 una sola chancla|🩴 one single chancla;🪜 una escalera corta|🪜 a very short ladder;🦜 un perico grosero|🦜 a rude parrot;☕ una cafetera sin café|☕ a coffee maker with no coffee;🎺 una trompeta|🎺 a trumpet;🧯 un extintor vacío|🧯 an empty fire extinguisher;🗺️ un mapa de otro país|🗺️ a map of another country;🪣 una cubeta con hueco|🪣 a bucket with a hole;🕶️ gafas de sol|🕶️ sunglasses;🧀 diez libras de queso|🧀 ten pounds of cheese;🎣 una caña de pescar|🎣 a fishing rod;🪩 una bola de discoteca|🪩 a disco ball;🧸 un oso gigante|🧸 a giant teddy bear;🥄 una cuchara (para cavar)|🥄 a spoon (for digging)`.split(";");
// Secret missions: what to count in the player's log, and how many ("k" grows in long games).
export const MISSIONS = [
  ["🍽️", "Busca comida {k} veces|Look for food {k} times", (l, k) => l.food >= k], ["🔦", "Busca pilas {k} veces|Look for batteries {k} times", (l, k) => l.batt >= k], ["⛏️", "Cava {k} veces|Dig {k} times", (l, k) => l.dig >= k], ["😈", "Roba {k} veces|Steal {k} times", (l, k) => l.steal >= k],
  ["😇", "No robes nunca|Never steal", (l) => !l.steal], ["👀", "Espía a {k} personas diferentes|Spy on {k} different people", (l, k) => l.seen.length >= k], ["🚫", "No espíes a nadie|Never spy on anybody", (l) => !l.spy], ["🥶", "Que te manden al balcón|Get sent to the balcony", (l) => l.jail >= 1],
  ["🕊️", "Que nunca te manden al balcón|Never get sent to the balcony", (l) => !l.jail], ["🤫", "Engaña al guardia {k} veces|Fool the guard {k} times", (l, k) => l.quiet >= k], ["🐑", "Vota con la mayoría {k} veces|Vote with the majority {k} times", (l, k) => l.with >= k], ["🐐", "Vota contra la mayoría {k} veces|Vote against the majority {k} times", (l, k) => l.against >= k],
  ["🎒", "Termina con 3 cosas escondidas o más|End with 3 or more hidden things", (l, k, p) => p.stash >= 3], ["🎭", "Haz 4 cosas diferentes|Do 4 different things", (l) => ["food", "batt", "dig", "steal", "spy"].filter((x) => l[x]).length >= 4],
];
export const PASSES = "🍎🔑🐟🌙🎩🔔🍋🚲⚽🎈🦀🌵".match(/\p{Extended_Pictographic}/gu);
