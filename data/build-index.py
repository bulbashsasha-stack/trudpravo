#!/usr/bin/env python3
"""Build the separate UNVERIFIED employer-name index from the CC-BY source.
Usage: python data/build-index.py /path/to/by-companies.csv.gz
See README.md for source, license/attribution, and limitations.
"""
import collections, csv, gzip, json, math, re, sys, unicodedata
from pathlib import Path
LEGAL = re.compile(r'(?<![а-яa-z0-9])(?:ооо|оао|зао|сзао|сооо|соао|чуп|руп|куп|гуп|одо|кфх|гуо|уо|уп|сп ооо|сп оао|тчуп|пту п|llc|ojsc|cjsc|jsc|ltd|ooo|oao|zao)(?![а-яa-z0-9])|акционерное общество|унитарное предприятие|общество с ограниченной ответственностью|производственное объединение|производственный кооператив', re.I)
INDUSTRIAL = re.compile(r'(?<![а-яa-z0-9])(?:[а-я-]*завод[а-я]*|[а-я-]*фабрик[а-я]*|[а-я-]*комбинат[а-я]*|предприятие|[а-я-]*производство|[а-я-]*лесхоз|[а-я-]*мясокомбинат|[а-я-]*птицефабрик[а-я]*|[а-я-]*агрокомбинат|[а-я-]*агрофирм[а-я]*|[а-я-]*хлебозавод|[а-я-]*сельхозпредприятие|[а-я-]*карьер|[а-я-]*логистическ[а-я]* центр|[а-я-]*электростанция|больница|поликлиника|гимназия|школа|колледж|техникум|санаторий)(?![а-яa-z0-9])', re.I)
EXCLUDE = re.compile(r'(^|[\s\W])(?:ип|индивидуальный предприниматель|индивидуальный|частный мастер|остановка|автобус|троллейбус|маршрутка|улица|ул\.|перекресток|перекрёсток|платформа|в/ч|воинская часть|военкомат|пограничный|погранотряд|пограничная|автовокзал|рынок)(?=$|[\s\W])', re.I)
GENERIC = re.compile(r'^(?:офис|парикмахерская|магазин|кафе|бар|ресторан|салон|ателье|автосервис|школа|торговый центр|пункт выдачи заказов|аптека|ремонт|мастерская|цех|завод|фабрика|птицефабрика|заправка|банк|гостиница|отель|станция|больница|поликлиника|продукты|склад|неизвестно|[0-9]+)$', re.I)
SOCIAL = {'instagram.com','vk.com','facebook.com','t.me','taplink.cc','linktr.ee','ok.ru','youtube.com','google.com','yandex.ru','yandex.by','2gis.by','2gis.ru','maps.google.com','foursquare.com','tiktok.com','wa.me'}
OTHER = re.compile(r'\b(?:памятник|сквер|парк|площадь|могила|стадион|маршрут|остров|переход|переулок|дорога|база отдыха|дом №|церковь|часовня)\b', re.I)
PERSON = re.compile(r'[А-ЯЁІЎ][а-яёіў-]+(?: [А-ЯЁІЎ][а-яёіў-]+){2}')
def normalize(s): return ' '.join(unicodedata.normalize('NFKC', s).strip().split())
def build(source, target):
    selected = {}
    with gzip.open(source, 'rt', encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            name=normalize(r['name']); city=normalize(r['city'])[:80]; dom=r['domain'].lower().strip().removeprefix('www.'); src=r['source']
            if r.get('country')!='BY' or src not in ('overture','foursquare'): continue
            if len(name)<3 or len(name)>140 or not re.search(r'[a-zа-яёіў]', name, re.I) or EXCLUDE.search(name) or GENERIC.fullmatch(name): continue
            kind=2 if LEGAL.search(name) else 1 if INDUSTRIAL.search(name) else 0
            if not kind and not (src=='overture' and dom and dom not in SOCIAL and '.' in dom and not any(dom.endswith('.'+d) for d in SOCIAL)): continue
            if not kind and (OTHER.search(name) or PERSON.fullmatch(name)): continue
            key=(name.casefold(),city.casefold()); old=selected.get(key)
            if old is None or (kind,src=='overture')>(old[3],old[2]=='overture'): selected[key]=[name,city,src,kind]
    rows=sorted(selected.values(),key=lambda x:(x[0].casefold(),x[1].casefold())); size=math.ceil(len(rows)/8)
    for i in range(8):
        part=rows[i*size:(i+1)*size]; file=target/f'by-employer-names-{i+1}.json'
        file.write_text(json.dumps(part,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print(len(rows),'rows;',len({r[0].casefold() for r in rows}),'distinct names;',collections.Counter(r[2] for r in rows))
if __name__=='__main__': build(Path(sys.argv[1]),Path(__file__).resolve().parent)
