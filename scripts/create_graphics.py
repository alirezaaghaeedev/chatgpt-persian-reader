"""Build precise-size original promo artwork using actual demo captures."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
root=Path(__file__).resolve().parents[1]; a=root/'assets'
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(n,b=False):return ImageFont.truetype(B if b else F,n)
def tile(w,h,name):
 im=Image.new('RGB',(w,h),'#124f40'); d=ImageDraw.Draw(im); s=w/440
 if w==440:
  logo=Image.open(a/'store-icon-128.png').resize((66,66));im.paste(logo,(24,23),logo)
  d.text((24,108),'Persian Reader',font=font(30,True),fill='#f0fbf4');d.text((24,151),'for ChatGPT',font=font(22),fill='#b9efd3');d.text((24,202),'Read Persian more comfortably.',font=font(16),fill='#e8f4eb');d.text((24,236),'SMART RTL  ·  LOCAL FONTS',font=font(12,True),fill='#b9efd3')
 else:
  logo=Image.open(a/'store-icon-128.png').resize((100,100));im.paste(logo,(64,60),logo)
  d.text((64,194),'Persian Reader',font=font(48,True),fill='#f0fbf4');d.text((64,260),'for ChatGPT',font=font(32),fill='#b9efd3');d.text((64,330),'Smart RTL. Custom typography.',font=font(22),fill='#e8f4eb');d.text((64,367),'Local settings. No telemetry.',font=font(22),fill='#e8f4eb');d.text((64,480),'INDEPENDENT BROWSER EXTENSION',font=font(13,True),fill='#b9efd3')
  shot=Image.open(a/'screenshot-01-reader.png').convert('RGB');shot.thumbnail((760,480));im.paste(shot,(600,43))
 im.save(a/name)
tile(440,280,'promo-small-440x280.png');tile(1400,560,'promo-marquee-1400x560.png')
# Separate demo images from promotion artwork. Preserve complete visible popup area.
im=Image.new('RGB',(1280,800),'#edf3ee'); d=ImageDraw.Draw(im)
d.text((65,65),'Typography controls',font=font(42,True),fill='#124f40');d.text((65,126),'Choose a font. Check its actual load status.',font=font(23),fill='#375c4e');d.text((65,166),'Independent settings for reading and writing.',font=font(21),fill='#375c4e')
shot=Image.open(a/'screenshot-01-reader.png').convert('RGB');shot.thumbnail((710,460));im.paste(shot,(65,236))
d.text((65,725),'DEMO · Synthetic conversation and local font',font=font(15),fill='#496a5c')
if (a/'demo-popup.png').exists():
 p=Image.open(a/'demo-popup.png').convert('RGB');p.thumbnail((395,740));im.paste(p,(825,30))
 im.save(a/'screenshot-02-controls.png')
