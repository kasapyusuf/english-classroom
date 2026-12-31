// Original example activities. The IDs connect lesson notes and progress to each theme.
const CURRICULUM_DATA = (() => {
    function theme(id, title, pairs, ...structures) {
        const words = pairs.split('|').map(pair => {
            const [term, translation] = pair.split('=');
            return { term, translation, hints: [title] };
        });
        return { id, title, words, structures };
    }

    const elementary = {
        year5: {
            title: '5. Sınıf',
            themes: [
                theme('y5t1', 'A picnic basket',
                    'basket=sepet|blanket=örtü|pear=armut|bread=ekmek|bottle=şişe|cheese=peynir|grapes=üzüm|share=paylaşmak',
                    'What is in your basket?', 'Can we share the grapes?'),
                theme('y5t2', 'Build a playground',
                    'slide=kaydırak|swing=salıncak|bench=bank|gate=kapı|sand=kum|tree=ağaç|near=yakınında|behind=arkasında',
                    'Draw a bench near the swing.', 'The slide is behind the tree.'),
                theme('y5t3', 'Lost and found',
                    'glove=eldiven|scarf=atkı|key=anahtar|pocket=cep|purple=mor|pair=çift|lost=kayıp|mine=benimki',
                    'Whose scarf is this?', 'The purple one is mine.'),
                theme('y5t4', 'Shadow theatre',
                    'lamp=lamba|hand=el|wall=duvar|shadow=gölge|rabbit=tavşan|jump=zıplamak|turn=dönmek|slowly=yavaşça',
                    'Can your rabbit jump?', 'Turn your hand slowly.')
            ]
        },
        year6: {
            title: '6. Sınıf',
            themes: [
                theme('y6t1', 'A balcony garden',
                    'seed=tohum|soil=toprak|pot=saksı|root=kök|leaf=yaprak|water=sulamak|grow=büyümek|sunlight=güneş ışığı',
                    'How often do you water this plant?', 'It needs more sunlight.'),
                theme('y6t2', 'A day at the harbour',
                    'ferry=vapur|pier=iskele|ticket=bilet|passenger=yolcu|wave=dalga|island=ada|leave=ayrılmak|arrive=varmak',
                    'When does the ferry leave?', 'It arrives at half past ten.'),
                theme('y6t3', 'The repair table',
                    'button=düğme|thread=iplik|zipper=fermuar|fabric=kumaş|hole=delik|sew=dikmek|broken=bozuk|fix=onarmak',
                    'There is a hole in my bag.', 'Could you fix the zipper?'),
                theme('y6t4', 'The class café',
                    'menu=menü|bowl=kâse|spoon=kaşık|soup=çorba|toast=kızarmış ekmek|order=sipariş vermek|sweet=tatlı|salty=tuzlu',
                    'I would like a bowl of soup.', 'Is it too salty?')
            ]
        },
        year7: {
            title: '7. Sınıf',
            themes: [
                theme('y7t1', 'Museum mysteries',
                    'exhibit=sergi nesnesi|clue=ipucu|label=etiket|pottery=çanak çömlek|ancient=antik|discover=keşfetmek|tool=alet|century=yüzyıl',
                    'Who discovered this tool?', 'What was it used for?'),
                theme('y7t2', 'Plan a cycle route',
                    'route=güzergâh|path=patika|bridge=köprü|slope=yokuş|helmet=kask|steep=dik|cross=karşıya geçmek|avoid=kaçınmak',
                    'This path is shorter than the other one.', 'We should avoid the steep slope.'),
                theme('y7t3', 'A tiny film studio',
                    'scene=sahne|script=senaryo|costume=kostüm|actor=oyuncu|director=yönetmen|record=kaydetmek|subtitle=altyazı|audience=seyirci',
                    'We are going to record the last scene.', 'Who will write the subtitles?'),
                theme('y7t4', 'Market day',
                    'stall=tezgâh|price=fiyat|change=para üstü|local=yerel|fresh=taze|kilogram=kilogram|weigh=tartmak|choose=seçmek',
                    'How much do the apples weigh?', 'I chose the local pears.')
            ]
        },
        year8: {
            title: '8. Sınıf',
            themes: [
                theme('y8t1', 'An accessible library',
                    'entrance=giriş|ramp=rampa|shelf=raf|sign=tabela|width=genişlik|reach=uzanmak|accessible=erişilebilir|suggest=önermek',
                    'How could we improve the entrance?', 'I suggest moving this shelf.'),
                theme('y8t2', 'Test a paper boat',
                    'fold=katlamak|float=su üzerinde durmak|sink=batmak|weight=ağırlık|predict=tahmin etmek|measure=ölçmek|result=sonuç|compare=karşılaştırmak',
                    'What will happen if we add a coin?', 'Our results were different.'),
                theme('y8t3', 'A neighbourhood exchange',
                    'borrow=ödünç almak|lend=ödünç vermek|return=iade etmek|swap=takas etmek|condition=durum|spare=yedek|offer=teklif etmek|arrange=ayarlamak',
                    'Would you lend me your spare tent?', 'I can return it by Friday.'),
                theme('y8t4', 'Design a quiet square',
                    'traffic=trafik|shade=gölge|fountain=çeşme|pedestrian=yaya|reduce=azaltmak|noise=gürültü|survey=anket|proposal=öneri',
                    'If we plant trees, the square will have more shade.', 'Which proposal would you choose?')
            ]
        }
    };

    const preschool = {
        level1: {
            title: '36–48 ay',
            themes: [
                theme('l1t1', 'Peekaboo', 'face=yüz|hands=eller|hide=saklanmak', 'Hide your face!'),
                theme('l1t2', 'Toy shelf', 'ball=top|bear=ayı|car=araba', 'Find the bear.'),
                theme('l1t3', 'Little feet', 'foot=ayak|step=adım|stop=durmak', 'Take a step.'),
                theme('l1t4', 'Fruit bowl', 'apple=elma|banana=muz|pear=armut', 'Show me a pear.'),
                theme('l1t5', 'Cloud watch', 'sky=gökyüzü|sun=güneş|cloud=bulut', 'Look up!'),
                theme('l1t6', 'Finger paint', 'red=kırmızı|blue=mavi|dot=nokta', 'Make a blue dot.'),
                theme('l1t7', 'Pet corner', 'cat=kedi|dog=köpek|bird=kuş', 'Where is the cat?'),
                theme('l1t8', 'Bedtime', 'moon=ay|star=yıldız|sleep=uyumak', 'Good night, moon!')
            ]
        },
        level2: {
            title: '48–60 ay',
            themes: [
                theme('l2t1', 'Funny faces', 'eyes=gözler|nose=burun|mouth=ağız|smile=gülümsemek', 'Point to your nose.'),
                theme('l2t2', 'Toy boxes', 'box=kutu|in=içinde|out=dışarı|ball=top', 'Put the ball in the box.'),
                theme('l2t3', 'Animal parade', 'duck=ördek|frog=kurbağa|hop=zıplamak|walk=yürümek', 'Hop like a frog!'),
                theme('l2t4', 'Snack time', 'pear=armut|plate=tabak|one=bir|two=iki', 'Two pears, please.'),
                theme('l2t5', 'Rainy day', 'rain=yağmur|boots=çizme|coat=mont|wet=ıslak', 'My boots are wet.'),
                theme('l2t6', 'Paper shapes', 'circle=daire|square=kare|yellow=sarı|green=yeşil', 'Find a green square.'),
                theme('l2t7', 'Pet shop', 'fish=balık|tail=kuyruk|big=büyük|small=küçük', 'Is the fish big?'),
                theme('l2t8', 'Star count', 'star=yıldız|three=üç|four=dört|count=saymak', 'Count the stars.')
            ]
        },
        level3: {
            title: '60–72 ay',
            themes: [
                theme('l3t1', 'A puppet visits', 'puppet=kukla|happy=mutlu|sad=üzgün|tired=yorgun|wave=el sallamak', 'How do you feel?', 'I feel happy.'),
                theme('l3t2', 'Missing toys', 'bear=ayı|chair=sandalye|bed=yatak|under=altında|on=üstünde', 'Where is the bear?', 'It is on the chair.'),
                theme('l3t3', 'At the pond', 'pond=gölet|duck=ördek|swim=yüzmek|fly=uçmak|fast=hızlı', 'Can a duck swim?', 'Yes, it can.'),
                theme('l3t4', 'Make a sandwich', 'bread=ekmek|cheese=peynir|tomato=domates|want=istemek|please=lütfen', 'Do you want cheese?', 'Yes, please.'),
                theme('l3t5', 'Dress the puppet', 'hat=şapka|scarf=atkı|cold=soğuk|warm=ılık|wear=giymek', 'It is cold.', 'Put on your hat.'),
                theme('l3t6', 'A paper robot', 'robot=robot|triangle=üçgen|circle=daire|arm=kol|leg=bacak', 'How many arms?', 'It has two arms.'),
                theme('l3t7', 'Guess my pet', 'ears=kulaklar|long=uzun|short=kısa|rabbit=tavşan|tail=kuyruk', 'It has long ears.', 'Is it a rabbit?'),
                theme('l3t8', 'A night walk', 'moon=ay|light=ışık|dark=karanlık|quiet=sessiz|see=görmek', 'What can you see?', 'I can see the moon.')
            ]
        }
    };

    return {
        muf1: {
            name: 'Ortaokul',
            description: '5–8. sınıflar için örnek kelime listeleri ve konuşma etkinlikleri.',
            levels: elementary
        },
        muf2: {
            name: 'Okul Öncesi',
            description: 'Oyunla İngilizce için örnek temalar',
            levels: preschool,
            programInfo: {
                spiralStructure: [
                    { level: '36–48 ay', focus: 'Nesneleri tanıma', method: 'İki oyuncaktan birini işaret etme', goal: 'Bir kelimeyi hareketle eşleştirme' },
                    { level: '48–60 ay', focus: 'İki özelliği birleştirme', method: 'Renkli şekilleri bulma', goal: 'Kısa bir yönergeyi izleme' },
                    { level: '60–72 ay', focus: 'Soru ve cevap', method: 'Kuklayla karşılıklı konuşma', goal: 'Bir tercihi kısa cümleyle anlatma' }
                ],
                objectives: {
                    cognitive: ['Aynı renkteki kartları bulma', 'Bir nesnenin yerini tarif etme'],
                    language: ['Bir hayvanı özellikleriyle anlatma', 'Kısa sorulara yanıt verme'],
                    social: ['Oyuncağı sırayla kullanma', 'Bir arkadaşından nesne isteme'],
                    motor: ['Bir hayvanın hareketini canlandırma', 'Parmakla şekil çizme']
                }
            }
        }
    };
})();
