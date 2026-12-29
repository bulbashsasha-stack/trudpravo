'use strict';
const DIRECTORY = [
{"name":"МТЗ","legal":"ОАО «Минский тракторный завод»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Минск","aliases":["Минский тракторный завод","мтз","mtz","беларус тракторы","мінскі трактарны завод"],"sector":"Машиностроение","work":"Сельскохозяйственные и лесные тракторы, другая техника.","history":"Завод основан в 1946 году","staff":"Около 16 000 · 2026 г.","unp":"100316761","reg":"30.10.1994","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/100316761"},{"title":"mir24.tv","url":"https://by.mir24.tv/news/16672389/80-letie-minskogo-traktornogo-zavoda.-pochemu-zavod-nazyvayut-unikalnym-po-mirovym-merkam"}],"id":"100316761","status":""},
{"name":"МАЗ","legal":"ОАО «МАЗ» — управляющая компания холдинга «БЕЛАВТОМАЗ»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Минск","aliases":["Минский автомобильный завод","маз","maz","белавтомаз","Минский автозавод"],"sector":"Автомобилестроение","work":"Грузовые автомобили, автобусы и электробусы.","history":"История завода с 1944 года","staff":"Более 13 000 · 2026 г.","unp":"100320487","reg":"12.05.1992","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/100320487"},{"title":"avtomash.ru","url":"https://www.avtomash.ru/katalog/pred/auto/maz/maz_istori.htm"},{"title":"eia.media","url":"https://eia.media/ru/article/society/rabota-s-polnoy-samootdachey"},{"title":"amp.dw.com","url":"https://amp.dw.com/ru/ne-hvataet-400-rabotnikov-sankcii-podryvaut-rabotu-maz-v-belarusi/a-76211401"}],"id":"100320487","status":""},
{"name":"БЕЛАЗ","legal":"ОАО «БЕЛАЗ» — управляющая компания холдинга «БЕЛАЗ-ХОЛДИНГ»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Жодино","aliases":["Белорусский автомобильный завод","белаз","belaz","белаз холдинг"],"sector":"Тяжёлое машиностроение","work":"Карьерные самосвалы и техника для горных работ.","history":"История завода с 1948 года","staff":"","unp":"600038906","reg":"23.12.1996","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/600038906"},{"title":"mybelaz.ru","url":"https://www.mybelaz.ru/company/history-belaz/"}],"id":"600038906","status":""},
{"name":"БМЗ","legal":"ОАО «БМЗ — управляющая компания холдинга „БМК“»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Жлобин","aliases":["Белорусский металлургический завод","бмз","бмк","bmz","белмет","Белорусский металлургический завод БМЗ"],"sector":"Металлургия","work":"Сталь, прокат, трубы и металлические изделия.","history":"Первая плавка в 1984 году","staff":"Около 11 000 · 2026 г.","unp":"400074854","reg":"24.04.1991","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/400074854"},{"title":"exponet.ru","url":"https://www.exponet.ru/exhibitions/online/metallmo2004/belorusskij.ru.html"},{"title":"metallan.by","url":"https://metallan.by/metallurgiya/bmz-q1-2026-itogi/"}],"id":"400074854","status":""},
{"name":"ОЛИВЕР","legal":"ООО «ОЛИВЕР»","abbr":"ООО","form":"Общество с ограниченной ответственностью","city":"Минск","aliases":["Оливер","Свармет","Завод Свармет","Борисов","Oliver","svarmet","Завод сварочных материалов"],"sector":"Сварочные материалы и металлопродукция","work":"Сварочная проволока, электроды, сетка и крепёж. В Борисове работает филиал «Завод Свармет».","history":"Компания основана в 1993 году","staff":"Более 500 в компании · год не указан","unp":"100172845","reg":"26.01.1993","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/100172845"},{"title":"oliver.by","url":"https://oliver.by/company/history/?PAGEN_1=2"},{"title":"oliver.by","url":"https://oliver.by/product/metalloproduktsiya/"},{"title":"budavnik.by","url":"https://www.budavnik.by/katalog/item/oliver-ooo-svarochnoe-oborudovanie"}],"id":"100172845","status":""},
{"name":"Речицкий метизный завод","legal":"ОАО «Речицкий метизный завод»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Речица","aliases":["РМЗ","rmz","метизный завод"],"sector":"Металлообработка","work":"Крепёж, проволока и изделия из неё.","history":"","staff":"2 037 · на 1 января 2023 г.","unp":"400024166","reg":"28.10.1992","sources":[{"title":"kiberon.kz","url":"https://kiberon.kz/search?lang=by&search=400024166"},{"title":"ru.wikipedia.org","url":"https://ru.wikipedia.org/wiki/%D0%A0%D0%B5%D1%87%D0%B8%D1%86%D0%BA%D0%B8%D0%B9_%D0%BC%D0%B5%D1%82%D0%B8%D0%B7%D0%BD%D1%8B%D0%B9_%D0%B7%D0%B0%D0%B2%D0%BE%D0%B4"}],"id":"400024166","status":""},
{"name":"АТЛАНТ","legal":"ЗАО «АТЛАНТ»","abbr":"ЗАО","form":"Закрытое акционерное общество","city":"Минск","aliases":["Минский завод холодильников","атлант","atlant","мзх"],"sector":"Бытовая техника","work":"Холодильники, морозильники, стиральные машины и компрессоры.","history":"Первая партия холодильников в 1962 году","staff":"Более 4 800 на трёх предприятиях · 2025 г.","unp":"100010198","reg":"26.05.1992","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/100010198"},{"title":"ohrana-truda.by","url":"https://www.ohrana-truda.by/applications/core/interface/file/attachment.php?id=209#page=3"},{"title":"metallan.by","url":"https://metallan.by/promyshlennost/atlant-proizvodstvo-iv-kvartal-2025/"}],"id":"100010198","status":""},
{"name":"БЕЛДЖИ","legal":"СЗАО «БЕЛДЖИ»","abbr":"СЗАО","form":"Совместное закрытое акционерное общество","city":"Борисовский район","aliases":["Джили","Geely","Belgee","Борисов","Жодино"],"sector":"Автомобилестроение","work":"Производство легковых автомобилей.","history":"Сборка с 2013 года, новый завод открыт в 2017 году","staff":"Около 2 500 · февраль 2026 г.","unp":"690655942","reg":"23.12.2011","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/690655942"},{"title":"belgee.ru","url":"https://belgee.ru/about-belgee/"},{"title":"ixbt.com","url":"https://www.ixbt.com/news/2026/02/17/374-000-geely.html"}],"id":"690655942","status":""},
{"name":"Савушкин продукт","legal":"ОАО «Савушкин продукт»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Брест","aliases":["Савушкин","savushkin","брестский молочный комбинат"],"sector":"Молочная промышленность","work":"Переработка молока, производство молочной продукции.","history":"Брестский молочный комбинат запущен в 1976 году","staff":"6 914 · в среднем за 2025 г.","unp":"200030514","reg":"31.12.1996","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/200030514"},{"title":"brestobl.com","url":"https://brestobl.com/company/brestskiy/brest/savushkin-produkt-brest/history.html"},{"title":"reform.news","url":"https://reform.news/5-mlrd-rublej-vyruchki-i-bolee-570-mln-rublej-pribyli-savushkin-produkt-otchitalsja-za-2025-god/"}],"id":"200030514","status":""},
{"name":"Гродно Азот","legal":"ОАО «Гродно Азот»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Гродно","aliases":["Гродноазот","азот","гродненский азотно туковый завод"],"sector":"Химическая промышленность","work":"Производство азотных удобрений.","history":"Первая продукция в 1963 году","staff":"Около 10 000 · 2020 г.","unp":"500036524","reg":"02.07.1991","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/500036524"},{"title":"bdtt.by","url":"https://www.bdtt.by/partneryi/oao-grodno-azot"},{"title":"sputnik.by","url":"https://sputnik.by/20200916/Belneftekhim-tekhnicheskie-nepoladki-na-Grodno-Azot-ustraneny--1045692936.html"}],"id":"500036524","status":""},
{"name":"Гомсельмаш","legal":"ОАО «Гомсельмаш»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Гомель","aliases":["Гомельский завод сельскохозяйственного машиностроения","gomselmash","палессе","полесье"],"sector":"Сельхозмашиностроение","work":"Зерноуборочные и кормоуборочные комбайны, сельскохозяйственная техника.","history":"Первая продукция в 1930 году","staff":"8 483 · в среднем за 2024 г.","unp":"400051757","reg":"04.07.1995","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/400051757"},{"title":"vunivere.ru","url":"https://vunivere.ru/work93233"},{"title":"nashaniva.com","url":"https://nashaniva.com/ru/367490"}],"id":"400051757","status":""},
{"name":"Минский моторный завод","legal":"ОАО «Управляющая компания холдинга „Минский моторный завод“»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Минск","aliases":["ММЗ","минский моторный","mmz"],"sector":"Машиностроение","work":"Двигатели для автомобилей и другой техники.","history":"","staff":"Около 5 000 · 2013 г.","unp":"101326441","reg":"22.10.1991","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/101326441"},{"title":"director.by","url":"https://www.director.by/arkhiv-zhurnala/arkhiv-nomerov-2013/122--2013-sp-866"}],"id":"101326441","status":""},
{"name":"МЗКТ","legal":"ОАО «Минский завод колёсных тягачей»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Минск","aliases":["Минский завод колёсных тягачей","мзкт","volat","волат","mzkt"],"sector":"Автомобилестроение","work":"Большегрузные автомобили, прицепы и специальные колёсные шасси.","history":"","staff":"Более 4 000 · год не указан","unp":"100534485","reg":"26.03.1991","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/100534485"},{"title":"rabota.by","url":"https://rabota.by/employer/765716"}],"id":"100534485","status":""},
{"name":"Марк Формэль","legal":"ООО «Марк Формэль»","abbr":"ООО","form":"Общество с ограниченной ответственностью","city":"Узда","aliases":["Марк Формель","Mark Formelle","markformelle"],"sector":"Одежда и текстиль","work":"Оптовая торговля одеждой под брендом Mark Formelle.","history":"","staff":"","unp":"690591512","reg":"14.10.2009","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/690591512"},{"title":"contragento.by","url":"https://contragento.by/company/690591512"}],"id":"690591512","status":""},
{"name":"Евроторг","legal":"ООО «Евроторг»","abbr":"ООО","form":"Общество с ограниченной ответственностью","city":"Минск","aliases":["Евроопт","евродоставка","хит","грошык","euroopt","eurotorg"],"sector":"Розничная торговля","work":"Магазины продуктов питания и товаров повседневного спроса, включая сеть «Евроопт».","history":"История компании с 1993 года","staff":"Более 30 000 · год не указан","unp":"101168731","reg":"28.10.1996","sources":[{"title":"contragento.by","url":"https://www.contragento.by/company/101168731"},{"title":"linkedin.com","url":"https://by.linkedin.com/company/%D0%BE%D0%B1%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%BE-%D1%81-%D0%BE%D0%B3%D1%80%D0%B0%D0%BD%D0%B8%D1%87%D0%B5%D0%BD%D0%BD%D0%BE%D0%B9-%D0%BE%D1%82%D0%B2%D0%B5%D1%82%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D0%BE%D1%81%D1%82%D1%8C%D1%8E-%C2%AB%D0%B5%D0%B2%D1%80%D0%BE%D1%82%D0%BE%D1%80%D0%B3%C2%BB"}],"id":"101168731","status":""},
{"name":"А1","legal":"Унитарное предприятие «А1»","abbr":"УП","form":"Унитарное предприятие","city":"Минск","aliases":["А1","A1","велком","velcom","унитарное предприятие а1"],"sector":"Телекоммуникации","work":"Услуги мобильной связи и передачи данных.","history":"","staff":"","unp":"101528843","reg":"30.07.1998","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/101528843"}],"id":"101528843","status":""},
{"name":"Санта Бремор","legal":"СП «Санта Бремор» ООО","abbr":"СП ООО","form":"Совместное предприятие в форме ООО","city":"Брест","aliases":["санта бремор","santa bremor","bremor","бремор"],"sector":"Пищевая промышленность","work":"Переработка и консервирование рыбы и морепродуктов.","history":"","staff":"Более 5 000 · год не указан","unp":"200656098","reg":"23.03.1998","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/200656098"},{"title":"linkedin.com","url":"https://by.linkedin.com/company/bremor-official"}],"id":"200656098","status":""},
{"name":"Брестгазоаппарат","legal":"СП ОАО «Брестгазоаппарат»","abbr":"СП ОАО","form":"Совместное предприятие в форме ОАО","city":"Брест","aliases":["Гефест","gefest","Брест газоаппарат"],"sector":"Бытовая техника","work":"Кухонные плиты и другая бытовая техника GEFEST.","history":"Предприятие работает с 1951 года","staff":"","unp":"200050520","reg":"24.04.1991","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/200050520"},{"title":"brestobl.com","url":"https://brestobl.com/company/brestskiy/brest/brestgazoapparat/index.html"}],"id":"200050520","status":""},
{"name":"Белпочта","legal":"РУП «Белпочта»","abbr":"РУП","form":"Республиканское унитарное предприятие","city":"Минск","aliases":["Белорусская почта","почта","belpost"],"sector":"Почтовая связь","work":"Приём, обработка и доставка почтовых отправлений.","history":"","staff":"Более 17 000 · год не указан","unp":"101015738","reg":"25.05.1993","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/101015738"},{"title":"t.me","url":"https://t.me/s/jukola_news/56?q=%23%D0%AE%D0%9A%D0%9E%D0%9B%D0%90%D0%98%D0%9D%D0%A4%D0%9E%D0%91%D1%80%D0%B5%D1%81%D1%82"}],"id":"101015738","status":""},
{"name":"Белтелеком","legal":"РУП «Белтелеком»","abbr":"РУП","form":"Республиканское унитарное предприятие","city":"Минск","aliases":["Белтелеком","бел телеком","beltelecom","байфлай","byfly","зала","zala"],"sector":"Телекоммуникации","work":"Фиксированная связь, доступ в интернет и телевидение.","history":"Предприятие основано в 1995 году","staff":"Более 14 400 · 2020 г.","unp":"101007741","reg":"31.07.1995","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/101007741"},{"title":"itu.int","url":"https://www.itu.int/en/ITU-D/Regional-Presence/CIS/Documents/Events/2020/RDF/Presentations/ITU%20RDF%20CIS%20-%20Beltelecom.pdf#page=3"}],"id":"101007741","status":""},
{"name":"Нафтан","legal":"ОАО «Нафтан»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Новополоцк","aliases":["Нафтан","нафтан полимир","Новополоцкий нефтеперерабатывающий завод","новополоцкий нпз","naftan"],"sector":"Нефтепереработка","work":"Переработка нефти, производство топлива и нефтепродуктов.","history":"Начало производства в 1963 году","staff":"Около 9 100 · 2024 г.","unp":"300042199","reg":"18.06.1992","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/300042199"},{"title":"nefterynok.info","url":"https://www.nefterynok.info/novosti/oao-naftan-spravlyaet-50-letie"},{"title":"news.zerkalo.io","url":"https://news.zerkalo.io/economics/92235.html"}],"id":"300042199","status":""},
{"name":"Беларуськалий","legal":"ОАО «Беларуськалий»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Солигорск","aliases":["Беларусь калий","Беларускалий","Старобинский калийный комбинат","belaruskali"],"sector":"Горнодобывающая промышленность","work":"Добыча калийной руды и производство калийных удобрений.","history":"Основание комбината в 1958 году","staff":"Более 10 000 · год не указан","unp":"600122610","reg":"23.12.1996","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/600122610"},{"title":"fra-mos.ru","url":"https://fra-mos.ru/polozhenie-trudyashhixsya-oao-belaruskalij/"},{"title":"ru.linkedin.com","url":"https://ru.linkedin.com/company/belaruskali"}],"id":"600122610","status":""},
{"name":"Могилевхимволокно","legal":"ОАО «Могилевхимволокно»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Могилёв","aliases":["Могилёв химволокно","химволокно","мхв"],"sector":"Химическая промышленность","work":"Производство синтетических волокон и нитей.","history":"","staff":"Около 5 300 · год не указан","unp":"700117487","reg":"24.07.2000","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/700117487"},{"title":"mobile-business.by","url":"https://mobile-business.by/nowosti/v-belarusi/reportazh-promyshlennyi-brend-s-poluvekovoi-istoriei-traditsii-i-perspektivy-oao-mogilevkhimvolokno"}],"id":"700117487","status":""},
{"name":"Спартак","legal":"СП ОАО «Спартак»","abbr":"СП ОАО","form":"Совместное предприятие в форме ОАО","city":"Гомель","aliases":["Кондитерская фабрика Спартак","spartak"],"sector":"Кондитерское производство","work":"Шоколад, конфеты и другие кондитерские изделия.","history":"","staff":"","unp":"400078278","reg":"22.10.1996","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/400078278"}],"id":"400078278","status":""},
{"name":"Коммунарка","legal":"СОАО «Коммунарка»","abbr":"СОАО","form":"Совместное открытое акционерное общество","city":"Минск","aliases":["Кондитерская фабрика Коммунарка","kommunarka"],"sector":"Кондитерское производство","work":"Шоколад, конфеты и другие сладости.","history":"","staff":"Более 1 500 · по данным «СБ»","unp":"100088732","reg":"09.12.1991","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/100088732"},{"title":"sb.by","url":"https://www.sb.by/articles/kachestvenno-i-vkusno-kommunarka.html"}],"id":"100088732","status":""},
{"name":"АСБ Беларусбанк","legal":"ОАО «АСБ Беларусбанк»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Минск","aliases":["Беларусбанк","АСБ Беларусбанк","банк беларусь","Акционерный Сберегательный банк Беларусбанк","belarusbank"],"sector":"Банковские услуги","work":"Счета, платежи, кредиты и вклады для граждан и организаций.","history":"","staff":"","unp":"100325912","reg":"09.10.1995","sources":[{"title":"digitalpassport.by","url":"https://digitalpassport.by/100325912-aktsionernyy-sberegatelnyy-bank-belarusbank-oao-asb-belarusbank"}],"id":"100325912","status":""},
{"name":"Мобильные ТелеСистемы","legal":"СООО «Мобильные ТелеСистемы»","abbr":"СООО","form":"Совместное общество с ограниченной ответственностью","city":"Минск","aliases":["МТС","MTS","мобильные телесистемы"],"sector":"Телекоммуникации","work":"Мобильная связь и передача данных.","history":"","staff":"","unp":"800013732","reg":"04.04.2002","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/800013732"}],"id":"800013732","status":""},
{"name":"Конте Спа","legal":"СООО «Конте Спа»","abbr":"СООО","form":"Совместное общество с ограниченной ответственностью","city":"Гродно","aliases":["Конте","Conte","conte spa"],"sector":"Лёгкая промышленность","work":"Производство чулочно-носочных изделий и одежды.","history":"","staff":"Около 3 000 · год не указан","unp":"590618458","reg":"17.12.2004","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/590618458"},{"title":"a2c.by","url":"https://a2c.by/company/brands/conte/"}],"id":"590618458","status":""},
{"name":"ИНТЕГРАЛ","legal":"ОАО «ИНТЕГРАЛ» — управляющая компания холдинга «ИНТЕГРАЛ»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Минск","aliases":["Интеграл холдинг","integral","завод полупроводниковых приборов"],"sector":"Микроэлектроника","work":"Полупроводниковые приборы и электронные компоненты.","history":"Первый завод введён в строй в 1963 году","staff":"","unp":"100386629","reg":"28.01.1992","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/100386629"},{"title":"pressrelease.by","url":"https://pressrelease.by/integral/"}],"id":"100386629","status":""},
{"name":"Лидское пиво","legal":"ОАО «Лидское пиво»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Лида","aliases":["лидскае","лидское","лидский пивзавод"],"sector":"Производство напитков","work":"Пивоварение и выпуск напитков.","history":"","staff":"840 · 2022 г.","unp":"500022116","reg":"19.11.1992","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/500022116"},{"title":"interfax.ru","url":"https://www.interfax.ru/business/826678"}],"id":"500022116","status":""},
{"name":"Белшина","legal":"ОАО «Белшина»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Бобруйск","aliases":["Белшина","Бобруйский шинный завод","belshina"],"sector":"Шинная промышленность","work":"Производство резиновых шин, покрышек и камер.","history":"","staff":"Около 7 200 · по данным отраслевой публикации","unp":"700016217","reg":"16.06.1992","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/700016217"},{"title":"4tochki.ru","url":"https://www.4tochki.ru/news/novosti-rynka-shin-i-avtokomponentov/2024/yanvar/01/belorusskie-zhurnalisty-posetili-bobruyskiy-shinnyy-kombinat-kompanii-belshina.html"}],"id":"700016217","status":""},
{"name":"Банк ВТБ (Беларусь)","legal":"ЗАО Банк ВТБ (Беларусь)","abbr":"ЗАО","form":"Закрытое акционерное общество","city":"Минск","aliases":["втб","vtb","ВТБ Беларусь"],"sector":"Банковские услуги","work":"Банковское обслуживание физических лиц и бизнеса.","history":"","staff":"1 343 · среднее за II квартал 2026 г.","unp":"101165625","reg":"07.10.1996","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/101165625"},{"title":"dashboard.tokenbel.info","url":"https://dashboard.tokenbel.info/events/741-vtb-belarus-obnovil-dannye-po-obligatsiyam-20-vypuska"}],"id":"101165625","status":""},
{"name":"Милавица","legal":"СП ЗАО «Милавица»","abbr":"СП ЗАО","form":"Совместное предприятие в форме ЗАО","city":"Минск","aliases":["Милавица","milavitsa"],"sector":"Лёгкая промышленность","work":"Пошив и производство нижнего белья.","history":"","staff":"","unp":"100055049","reg":"23.04.1992","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/100055049"}],"id":"100055049","status":""},
{"name":"Холдинговая компания «Пинскдрев»","legal":"ЗАО «Холдинговая компания „Пинскдрев“»","abbr":"ЗАО","form":"Закрытое акционерное общество","city":"Пинск","aliases":["Пинскдрев","pinskdrev","пинск древ"],"sector":"Мебельная промышленность","work":"Корпусная и мягкая мебель.","history":"","staff":"7 500 в компании · год не указан","unp":"200250960","reg":"14.08.1992","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/200250960"},{"title":"pinskdrev.ru","url":"https://pskov.pinskdrev.ru/en/optovikam/"}],"id":"200250960","status":""},
{"name":"БНБК","legal":"ЗАО «Белорусская национальная биотехнологическая корпорация»","abbr":"ЗАО","form":"Закрытое акционерное общество","city":"Пуховичский район","aliases":["Белорусская национальная биотехнологическая корпорация","бнбк","Дукора","bnbc"],"sector":"Биотехнологии","work":"Корма для животных и кормовые добавки.","history":"","staff":"","unp":"690664593","reg":"11.08.2016","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/690664593"},{"title":"digitalpassport.by","url":"https://digitalpassport.by/690664593-bnbk"}],"id":"690664593","status":""},
{"name":"АМКОДОР","legal":"ОАО «АМКОДОР» — управляющая компания холдинга","abbr":"ОАО","form":"Открытое акционерное общество","city":"Минск","aliases":["Амкодор","amkodor"],"sector":"Машиностроение","work":"Техника для строительства и других работ.","history":"","staff":"","unp":"100135676","reg":"04.04.1991","sources":[{"title":"sheets.by","url":"https://sheets.by/unp/100135676"}],"id":"100135676","status":""},
{"name":"Борисовский завод медицинских препаратов","legal":"ОАО «Борисовский завод медицинских препаратов»","abbr":"ОАО","form":"Открытое акционерное общество","city":"Борисов","aliases":["БЗМП","Борисовский завод медпрепаратов","боримед"],"sector":"Фармацевтика","work":"Производство лекарственных препаратов.","history":"","staff":"","unp":"600125834","reg":"21.10.1996","sources":[{"title":"contragento.by","url":"https://contragento.by/company/600125834"},{"title":"24farm.ru","url":"https://www.24farm.ru/firms/61/"}],"id":"600125834","status":""},
{"name":"Амета-Электрод","legal":"ООО «Амета-Электрод»","abbr":"ООО","form":"Общество с ограниченной ответственностью","city":"Светлогорск","aliases":["Амета","Светлогорский завод сварочных электродов","амета электрод","arcus","аркус"],"sector":"Сварочные материалы","work":"Производство и продажа сварочных электродов.","history":"Завод работает с 2005 года","staff":"141 в компании · 2024 г.","unp":"","reg":"Февраль 2023","sources":[{"title":"arcus.ru","url":"https://arcus.ru/svetlogorskij-zavod-svarochnyh-elektrodov-ameta-elektrod/"},{"title":"news.zerkalo.io","url":"https://news.zerkalo.io/economics/107136.html"},{"title":"belpromforum.by","url":"https://belpromforum.by/spis/nov/ameta.html?ml=1"}],"id":"local-ameta","status":""},
{"name":"БАЗтьюб","legal":"ООО «БАЗтьюб»","abbr":"ООО","form":"Общество с ограниченной ответственностью","city":"Жодино, Минская область","aliases":["БАЗтьюб","БАЗ тьюб","Базтюб","Базтуб","Базцьюб","baztube","baztyub","baz tube"],"sector":"Металлообработка, производство стальных труб","work":"Стальные холоднотянутые трубы для гидроцилиндров, карданных валов, нефтегазовой отрасли и общего назначения.","history":"В 2024 году компания сообщала о проекте нового завода в СЭЗ «Минск».","staff":"","unp":"691738570","reg":"03.09.2020 (по справочнику Контрагенто; сверить в ЕГР)","sources":[{"title":"Официальный сайт БАЗ","url":"https://baz.by/llcs/baztube.html"},{"title":"Контрагенто — реквизиты","url":"https://contragento.by/company/691738570"},{"title":"ASER — проект резидента СЭЗ","url":"https://aser.by/press-centr/novyj-rezident-sez-minsk/"}],"id":"691738570","status":""},
{"name":"Смолевичи Бройлер","legal":"ОАО «Смолевичи Бройлер»","abbr":"ОАО","form":"Открытое акционерное общество","city":"п. Октябрьский, Смолевичский район","aliases":["Смолевичибройлер","Смалявічы Бройлер","Смолевичи-Бройлер","Smolevichi Broyler","Smolevichi Broiler"],"sector":"Пищевая промышленность","work":"Переработка мяса сельскохозяйственной птицы.","history":"На учёте в МНС с 26.04.1994.","staff":"","unp":"600046788","reg":"14.10.1996 (по справочнику; сверить в ЕГР)","sources":[{"title":"МНС — данные по УНП","url":"https://grp.nalog.gov.by/api/grp-public/data?unp=600046788&charset=UTF-8&type=json"},{"title":"Контрагенто — регистрация","url":"https://contragento.by/company/600046788"},{"title":"Emitent.info — деятельность","url":"https://emitent.info/issuers/2403"}],"id":"600046788","status":"Действующий по МНС, проверено 29.12.2026"}
];
const FORMS = {"ОАО":"Открытое акционерное общество","ЗАО":"Закрытое акционерное общество","ООО":"Общество с ограниченной ответственностью","СП ООО":"Совместное предприятие в форме ООО","СП ОАО":"Совместное предприятие в форме ОАО","СП ЗАО":"Совместное предприятие в форме ЗАО","СОАО":"Совместное открытое акционерное общество","СЗАО":"Совместное закрытое акционерное общество","СООО":"Совместное общество с ограниченной ответственностью","УП":"Унитарное предприятие","РУП":"Республиканское унитарное предприятие","ОДО":"Общество с дополнительной ответственностью","КФХ":"Крестьянское (фермерское) хозяйство","ГП":"Государственное предприятие","ГУ":"Государственное учреждение","ГУО":"Государственное учреждение образования","ЧУП":"Частное унитарное предприятие","КУП":"Коммунальное унитарное предприятие"};
const registryPage='https://egr.gov.by/';
// Search only verified identities. Names may be approximate; numbers never are.
const orgForms=Object.keys(FORMS).map(k=>k.toLowerCase()).sort((a,b)=>b.length-a.length);
const formPattern=new RegExp('^(?:'+orgForms.join('|')+')(?: |$)');
const formSuffix=new RegExp(' (?:'+orgForms.join('|')+')$');
const formReplacements=Object.entries(FORMS).sort((a,b)=>b[1].length-a[1].length).map(([key,value])=>[value.toLowerCase().replace(/ё/g,'е').replace(/[()]/g,'').replace(/\s+/g,' '),key.toLowerCase()]);
function foldOrg(s){
 let v=String(s||'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/і/g,'и').replace(/ў/g,'у');
 v=v.replace(/[()]/g,'');
 for(const [name,key] of formReplacements)v=v.replace(name,key);
 // Correct visually identical mixed alphabets, not whole Latin brands.
 if(/[а-я]/.test(v))v=v.replace(/[aceopxykmhtb]/g,c=>({a:'а',c:'с',e:'е',o:'о',p:'р',x:'х',y:'у',k:'к',m:'м',h:'н',t:'т',b:'в'}[c]));
 return v.replace(/[^а-яa-z0-9]+/g,' ').trim().replace(/^(?:унп|unp) (?=[0-9 ]+$)/,'').slice(0,120);
}
const compactOrg=s=>s.replace(/ /g,'');
function bareOrg(s){
 const q=foldOrg(s);return q.replace(formPattern,'').replace(formSuffix,'').trim().replace(/^(?:сзао|сооо|соао|оао|ооо|зао|чуп|руп|куп|одо|гуо)(?=[а-я]{4})/,'');
}
function queryOrgForm(s){const q=foldOrg(s);return q.match(formPattern)?.[0].trim()||q.match(formSuffix)?.[0].trim()||q.match(/^(?:сзао|сооо|соао|оао|ооо|зао|чуп|руп|куп|одо|гуо)(?=[а-я]{4})/)?.[0]||''}
function keyboardOrg(s){const en='qwertyuiop[]asdfghjkl;\'zxcvbnm,.`',ru='йцукенгшщзхъфывапролджэячсмитьбюё';return [...s].map(c=>{const i=en.indexOf(c);return i>=0?ru[i]:c}).join('')}
const translitMap={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
function translitOrg(s){return [...s].map(c=>translitMap[c]??c).join('')}
function orgDistance(a,b){
 const d=[Array.from({length:b.length+1},(_,j)=>j)];
 for(let i=1;i<=a.length;i++){
  const cur=[i];d.push(cur);
  for(let j=1;j<=b.length;j++){
   cur[j]=Math.min(d[i-1][j]+1,cur[j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])cur[j]=Math.min(cur[j],d[i-2][j-2]+1);
  }
 }
 return d[a.length][b.length];
}
function fuzzyLimit(n){return n<4?0:n<8?1:n<14?2:n<22?3:4}
function closeOrg(q,n){
 const max=fuzzyLimit(q.length);if(!max||n.length<3)return 99;
 let best=Math.abs(q.length-n.length)<=max?orgDistance(q,n):99;
 // A typo in an unfinished word can still produce a useful suggestion.
 if(q.length>=5&&n.length>q.length){for(let k=Math.max(4,q.length-max);k<=Math.min(n.length,q.length+max);k++)best=Math.min(best,orgDistance(q,n.slice(0,k))+.25)}
 return best<=max+.25?best:99;
}
function orgRank(query,o){
 const folded=foldOrg(query),bare=bareOrg(query),q=compactOrg(bare),full=compactOrg(folded);
 if(full.length<2)return null;
 const id=String(o.unp||'');
 if(/^\d+$/.test(full))return id&&id===full?{rank:120,approximate:false}:full.length<9&&id.startsWith(full)?{rank:78,approximate:false}:null;
 const form=queryOrgForm(query),actual=foldOrg(o.abbr),conflict=!!form&&!!actual&&form!==actual;
 if(!q)return actual===folded?{rank:55,approximate:false}:null;
 const names=[o.name,o.legal,...(o.aliases||[])].filter(Boolean).map(bareOrg).filter(Boolean);
 const original=[o.name,o.legal,...(o.aliases||[])].map(foldOrg);
 let result={rank:0,approximate:false};
 function offer(rank,approximate){rank-=conflict?8:0;if(rank>result.rank)result={rank,approximate:approximate||conflict}}
 if(original.includes(folded))offer(110,false);
 const variants=[{v:bare,penalty:0}];
 if(/^[a-z ]+$/.test(bare)){variants.push({v:bareOrg(keyboardOrg(String(query).toLowerCase())),penalty:14});}
 for(const {v,penalty} of variants){
  const x=compactOrg(v);if(x.length<2)continue;
  for(const name of names){
   const nc=compactOrg(name);
   if(nc===x)offer(106-penalty,!!penalty);
   else if(nc.startsWith(x))offer(90-penalty,!!penalty);
   else if(v.split(' ').every(w=>name.split(' ').some(t=>t.startsWith(w))))offer(82-penalty,!!penalty);
   else if(x.length>=4&&nc.includes(x))offer(68-penalty,!!penalty);
   if(!/\d/.test(x))for(const t of [nc,...name.split(' ')]){const d=closeOrg(x,t);if(d!==99)offer(53-d*5-penalty,true);if(x.length===3&&t.length===3&&(x[0]+x[2]+x[1]===t||x[1]+x[0]+x[2]===t))offer(39-penalty,true)}
   if(/^[a-z ]+$/.test(v)&&/[а-я]/.test(name)){
    const latin=compactOrg(translitOrg(name));
    if(latin===x)offer(94,true);else if(latin.startsWith(x))offer(79,true);else{const d=closeOrg(x,latin);if(d!==99)offer(47-d*5,true)}
   }
  }
 }
 if(!result.rank&&q.length>=4&&[o.city,o.sector,o.work].some(s=>foldOrg(s).includes(bare)))offer(28,true);
 return result.rank?result:null;
}
function orgSearch(query,entries=DIRECTORY){
 return entries.map(o=>({o,m:orgRank(query,o)})).filter(x=>x.m).sort((a,b)=>b.m.rank-a.m.rank||a.o.name.localeCompare(b.o.name,'ru')).map(x=>({...x.o,...x.m}));
}
function registryVariants(query){
 const folded=foldOrg(query),bare=bareOrg(query),id=compactOrg(folded);
 if(/^\d+$/.test(id))return id.length===9?[id]:[];
 if(bare.length<3||!/[а-яa-z]/.test(bare))return [];
 const queries=[bare];
 // Search a distinctive word/prefix if the whole phrase had a typo or was joined.
 const words=bare.split(' ').filter(x=>x.length>=4).sort((a,b)=>b.length-a.length);
 if(/^[a-z ]+$/.test(bare))queries.push(bareOrg(keyboardOrg(String(query).toLowerCase())));
 else if(words.length>1)queries.push(words[0]);
 else if(bare.length>=7)queries.push(bare.slice(0,Math.min(7,bare.length-2)));
 return [...new Set(queries.filter(x=>x.length>=3))].slice(0,2);
}
function registryURL(query){
 const q=query.trim().replace(/\s+/g,' ');
 if(q.length<3||q.length>120||!/[A-Za-zА-Яа-яЁёІі0-9]/.test(q))return '';
 const n=q.replace(/\s+/g,'');
 if(/^\d+$/.test(n)&&n.length!==9)return '';
 const unp=/^\d{9}$/.test(n);
 return registryPage+'api/v2/egr/'+(unp?'getShortInfoByRegNum/':'getShortInfoByRegName/')+encodeURIComponent(unp?n:q);
}
function registryList(raw){
 const rows=Array.isArray(raw)?raw:raw&&raw.ngrn?[raw]:raw?.data??raw?.items??raw?.content;
 if(!Array.isArray(rows))throw Error('Unsupported registry response');
 const result=[],seen=new Set();
 function text(v){return (typeof v==='string'||typeof v==='number')?String(v).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,250):''}
 function pick(fields,...keys){return keys.map(k=>text(fields[k])).find(Boolean)||''}
 for(const row of rows.slice(0,100)){
  if(!row||typeof row!=='object')continue;
  const fields=Object.create(null);
  function visit(o,d){
   if(d>4||!o||typeof o!=='object')return;
   for(const [k,v] of Object.entries(o))if(text(v)&&fields[k.toLowerCase()]==null)fields[k.toLowerCase()]=text(v);
   for(const v of Object.values(o))if(v&&typeof v==='object')visit(v,d+1)
  }
  visit(row,0);
  const unp=pick(fields,'ngrn','unp','regnum');
  const legal=pick(fields,'vnaim','vnaimp','vnaimk','shortname','nameofcompany','vn');
  if(!/^[1-9]\d{8}$/.test(unp)||!legal||seen.has(unp)||/^(ип |индивидуальный предприниматель )/i.test(legal))continue;
  seen.add(unp);
  const status=pick(fields,'vnsostk','vnsost','statusname');
  const local=DIRECTORY.find(x=>x.unp===unp);
  const folded=foldOrg(legal);
  const abbr=Object.keys(FORMS).find(k=>folded.startsWith(foldOrg(k)+' '))||'';
  const date=pick(fields,'dreg','dregistration','registrationdate','dregdate');
  const reg=/^\d{4}-\d\d-\d\d/.test(date)?date.slice(0,10).split('-').reverse().join('.'):/^\d\d\.\d\d\.\d{4}/.test(date)?date.slice(0,10):'';
  const sources=[{title:'ЕГР',url:registryPage},...(local?.sources||[])];
  const entry={id:unp,unp,legal,name:legal,form:FORMS[abbr]||pick(fields,'vnopf','vopf'),abbr,
   city:pick(fields,'vaddress','vcity','city','vadr'),reg,sector:pick(fields,'vnved','vokedname','okedname'),work:'',history:'',staff:'',aliases:[],status,sources};
  result.push(local?{...local,legal,status,reg:reg||local.reg,sources}:entry);
  if(result.length>=30)break
 }
 if(rows.length&&!result.length)throw Error('No matching legal entities');
 return result;
}
// A second independent public, documented search source. It is not the full EGR.
const passportOrigin='https://digitalpassport.by';
const mnsPortal='https://grp.nalog.gov.by/grp/';
function mnsURL(unp){return /^[1-9]\d{8}$/.test(unp)?'https://grp.nalog.gov.by/api/grp-public/data?unp='+unp+'&charset=UTF-8&type=json':''}
function cleanOrgText(v,max=250){return (typeof v==='string'||typeof v==='number')?String(v).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,max):''}
function legalEntry(unp,name,legal,city,source,sources){
 const abbr=Object.keys(FORMS).sort((a,b)=>b.length-a.length).find(k=>queryOrgForm(name)===foldOrg(k)||queryOrgForm(legal)===foldOrg(k))||'';
 return {id:unp,unp,name,legal,city,abbr,form:FORMS[abbr]||'',aliases:[],sector:'',work:'',history:'',staff:'',reg:'',status:'',source,sources};
}
function passportList(raw){
 if(raw?.ok!==true||!Array.isArray(raw.results))throw Error('Unsupported directory response');
 const entries=[],seen=new Set();
 for(const row of raw.results.slice(0,10)){
  const obj=row?.schema_object;if(!obj||obj['@type']!=='Organization'||obj.address?.addressCountry!=='BY')continue;
  const unp=cleanOrgText(obj.taxID),name=cleanOrgText(obj.name),legal=cleanOrgText(obj.legalName)||name;
  if(!/^[1-9]\d{8}$/.test(unp)||!name||!legal||seen.has(unp)||/^(ип\b|индивидуальный предприниматель)/i.test(legal))continue;
  let page;try{page=new URL(row.url)}catch{continue}
  if(page.origin!==passportOrigin||!new RegExp('^/'+unp+'(?:-[a-z0-9-]+)?/?$','i').test(page.pathname)||page.username||page.password)continue;
  seen.add(unp);entries.push(legalEntry(unp,name,legal,cleanOrgText(obj.address.addressLocality),'Цифровой паспорт',[{title:'Цифровой паспорт — источник',url:page.origin+page.pathname},{title:'Проверить УНП в МНС',url:mnsURL(unp)}]));
 }
 return entries;
}
function mnsList(raw,requested){
 if(raw?.row==null){if(raw&&Object.hasOwn(raw,'row'))return [];throw Error('Unsupported MNS response')}
 const row=raw.row,unp=cleanOrgText(row.vunp),name=cleanOrgText(row.vnaimk),legal=cleanOrgText(row.vnaimp)||name;
 if(unp!==requested||!name||!legal||!queryOrgForm(name)&&!queryOrgForm(legal))return [];
 const result=legalEntry(unp,name,legal,cleanOrgText(row.vpadres),'МНС',[{title:'МНС — данные по УНП',url:mnsURL(unp)}]);
 const date=cleanOrgText(row.dreg);if(/^\d{4}-\d{2}-\d{2}$/.test(date))result.history='На учёте в МНС с '+date.split('-').reverse().join('.');
 const status=cleanOrgText(row.vkods);if(status)result.status=status+' по МНС';return [result];
}
function mergeOrgResults(query,groups){
 // One identity per UNP. The official live record overrides a directory name; never auto-select it.
 const map=new Map(),priority={'Каталог':0,'Цифровой паспорт':1,'DaData':2,'МНС':3,'ЕГР':4};
 for(const group of groups)for(const o of group){
  const old=map.get(o.id),item={...o,source:o.source||'Каталог'};
  if(!old){map.set(o.id,item);continue}
  const prefer=(priority[item.source]??0)>(priority[old.source]??0),primary=prefer?item:old,secondary=prefer?old:item;
  const sources=[...(primary.sources||[]),...(secondary.sources||[])].filter((x,i,a)=>a.findIndex(y=>y.url===x.url)===i);
  // Retain the verified local explanation when online source returns only basic identity.
  const merged={...secondary,...primary,sources,aliases:[...new Set([...(primary.aliases||[]),...(secondary.aliases||[])])]};
  for(const key of ['city','form','abbr','work','sector','history','staff','reg','status'])if(!merged[key])merged[key]=secondary[key]||'';
  map.set(o.id,merged);
 }
 const combined=[...map.values()],ranked=orgSearch(query,combined),numeric=/^\d{9}$/.test(compactOrg(foldOrg(query)));
 if(numeric)return ranked.filter(o=>o.unp===compactOrg(foldOrg(query))).slice(0,30);
 const seen=new Set(ranked.map(o=>o.id));
 // A real provider can recognize a trade name or typo which the local ranker has never seen.
 // Retain provider-confirmed identities as explicitly approximate suggestions, not invented names.
 const providerMatches=combined.filter(o=>!seen.has(o.id)&&o.source!=='Каталог').map(o=>({...o,approximate:true,rank:1}));
 return [...ranked,...providerMatches].slice(0,30);
}
async function readOrgJson(url,signal){
 const response=await fetch(url,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal,headers:{Accept:'application/json'}});
 if(!response.ok)throw Error('HTTP '+response.status);
 const type=response.headers.get('content-type')||'';if(!/json/i.test(type))throw Error('Unexpected response type');
 const body=await response.text();if(body.length>1500000)throw Error('Response too large');return JSON.parse(body);
}
function passportURL(query){return passportOrigin+'/.well-known/search?'+new URLSearchParams({q:query,limit:'10',format:'json'})}
// DaData's documented BY full-text suggestions API is optional: each user supplies
// their own API token in the current tab. Never embed or store a shared token.
const dadataDocs='https://dadata.ru/suggestions/outward/party_by/';
const dadataApi='https://suggestions.dadata.ru/suggestions/api/4_1/rs/';
const dadataStatuses={ACTIVE:'Действующая',LIQUIDATING:'Ликвидируется',LIQUIDATED:'Ликвидирована',BANKRUPT:'Банкротство',SUSPENDED:'Деятельность приостановлена',REORGANIZING:'Реорганизация'};
function ddDate(v){if(typeof v==='number'&&Number.isFinite(v)){const d=new Date(v);return Number.isNaN(+d)?'':d.toISOString().slice(0,10).split('-').reverse().join('.')}if(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}/.test(v))return v.slice(0,10).split('-').reverse().join('.');return ''}
function dadataList(raw,requested=''){
 if(!raw||!Array.isArray(raw.suggestions))throw Error('Unsupported DaData response');
 const result=[],seen=new Set();
 for(const row of raw.suggestions.slice(0,30)){
  const d=row?.data;if(!d||d.type!=='LEGAL')continue;const unp=cleanOrgText(d.unp),name=cleanOrgText(d.short_name_ru)||cleanOrgText(d.full_name_ru)||cleanOrgText(d.short_name_by)||cleanOrgText(d.full_name_by),legal=cleanOrgText(d.full_name_ru)||cleanOrgText(d.full_name_by)||name;
  if(!/^[1-9]\d{8}$/.test(unp)||!name||!legal||seen.has(unp)||requested&&unp!==requested)continue;
  seen.add(unp);const o=legalEntry(unp,name,legal,cleanOrgText(d.address),'DaData',[{title:'DaData — сведения из ЕГР',url:dadataDocs},{title:'Проверить УНП в МНС',url:mnsURL(unp)},{title:'ЕГР Беларуси',url:registryPage}]);
  o.aliases=[d.short_name_by,d.full_name_by,d.trade_name_ru,d.trade_name_by].map(v=>cleanOrgText(v)).filter(Boolean);
  o.reg=ddDate(d.registration_date);o.sector=cleanOrgText(d.oked_name);const status=dadataStatuses[d.status];if(status)o.status=status+' · по DaData'+(ddDate(d.actuality_date)?' · сведения '+ddDate(d.actuality_date):'');
  result.push(o);
 }
 return result;
}
async function dadataSearch(query,token,signal){
 if(!/^[A-Za-z0-9_-]{20,128}$/.test(token))throw Error('Invalid DaData token');
 const numeric=/^\d{9}$/.test(query),endpoint=dadataApi+(numeric?'findById':'suggest')+'/party_by';
 const response=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal,headers:{'Content-Type':'application/json','Accept':'application/json','Authorization':'Token '+token},body:JSON.stringify({query,count:15,filters:[{type:'LEGAL'}]})});
 if(!response.ok)throw Error('HTTP '+response.status);if(!/json/i.test(response.headers.get('content-type')||''))throw Error('Unexpected response type');
 const body=await response.text();if(body.length>1500000)throw Error('Response too large');return dadataList(JSON.parse(body),numeric?query:'');
}

async function searchEmployersOnline(query,signal,options={}){
 const variants=registryVariants(query);if(!variants.length)return {groups:[],available:[],unavailable:[]};
 const numeric=/^\d{9}$/.test(variants[0]);
 const providers=[{label:'ЕГР',url:registryURL,parse:raw=>registryList(raw).map(o=>({...o,source:'ЕГР'}))},
  numeric?{label:'МНС',url:mnsURL,parse:raw=>mnsList(raw,variants[0])}:{label:'Цифровой паспорт',url:passportURL,parse:passportList}];
 if(options.dadataToken)providers.push({label:'DaData',custom:v=>dadataSearch(v,options.dadataToken,signal)});
 const tasks=providers.map(async provider=>{
  let responded=false,out=[];
  try{
   for(const v of variants){
    if(signal.aborted)throw Error('Aborted');
    const rows=provider.custom?await provider.custom(v):provider.parse(await readOrgJson(provider.url(v),signal));responded=true;
    out.push(...rows);
    if(orgSearch(query,out).length||provider.custom&&out.length)break;
   }
   return {label:provider.label,results:out,ok:true};
  }catch(err){return {label:provider.label,results:out,ok:responded&&out.length>0,error:provider.label==='DaData'&&/HTTP 401|HTTP 403/i.test(String(err))?'token':''}}
 });
 const results=await Promise.all(tasks);return {groups:results.map(x=>x.results),available:results.filter(x=>x.ok).map(x=>x.label),unavailable:results.filter(x=>!x.ok).map(x=>x.label),dadataTokenError:results.some(x=>x.error==='token')};
}

function employerAction(action,raw) {
 const input=JSON.parse(raw);
 if(action==='all')return JSON.stringify([...DIRECTORY].sort((a,b)=>a.name.localeCompare(b.name,'ru')));
 if(action==='local')return JSON.stringify(orgSearch(input));
 if(action==='registry')return JSON.stringify(registryList(JSON.parse(input)));
 if(action==='url')return registryURL(input);
 throw Error('Unsupported operation');
}
