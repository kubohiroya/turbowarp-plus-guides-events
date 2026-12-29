"""Rebuild from turbowarp-webrtc@484fd081be49aa63b0d8fcbb80747c53757b252c/samples/two-tab-ping.sb3.

Pass the sample as argv[1] and dist/turbowarp-webrtc.js of @kubohiroya/turbowarp-webrtc@0.9.2 as
argv[2]. The published file is embedded as it is: the Editor opens a project without a question
only when its extension matches an official release byte for byte.
"""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import base64
import hashlib
import json
import sys

sample = Path(sys.argv[1])
if hashlib.sha256(sample.read_bytes()).hexdigest() != '3d56975f578fd6505bf28ef5ba1832dad936d887e1958ad91ea41a8f26833e03':
    raise ValueError('Unexpected WebRTC sample')
with ZipFile(sample) as source:
    project = json.loads(source.read('project.json'))
extension = Path(sys.argv[2]).read_bytes()
if hashlib.sha256(extension).hexdigest() != 'cdac662d7d113fc6f68bded215494a3e6d86ae39c7ece0e3a242fcab54ef3424':
    raise ValueError('Unexpected WebRTC extension')
project['extensionURLs'] = {'kubohiroyawebrtc': 'data:application/javascript;base64,'+base64.b64encode(extension).decode()}
stage = project['targets'][0]
stage['comments'] = {}
blocks = stage['blocks'] = {}
variables = stage['variables'] = {
    'role':['担当','未選択'], 'state':['接続','closed'], 'note':['案内','緑の旗で開始'],
    'pending':['応答待ち',0], 'count':['完了',0]}
ext = 'kubohiroyawebrtc_'


def block(op,fields=None,**args):
    key = 'n'+str(len(blocks))
    inputs = {}
    blocks[key] = dict(opcode=op,fields=fields or {},inputs=inputs,next=None,parent=None,shadow=False,topLevel=False)
    for name,value in args.items():
        if isinstance(value,tuple):
            child, = value
            blocks[child]['parent'] = key
            logical = name.startswith('SUBSTACK') or name=='CONDITION' or op in ('operator_and','operator_or')
            inputs[name] = [2,child] if logical else [3,child,[10,'']]
        elif value in variables:
            inputs[name] = [3,[12,variables[value][0],value],[10,'']]
        else:
            inputs[name] = [1,[4 if isinstance(value,int) else 10,str(value)]]
    return (key,)


def chain(*nodes):
    for (a,),(b,) in zip(nodes,nodes[1:]):
        blocks[a]['next'] = b
        blocks[b]['parent'] = a
    return nodes[0]


def script(x,y,*nodes):
    blocks[chain(*nodes)[0]].update(x=x,y=y,topLevel=True)


def key(k):
    return block('event_whenkeypressed',{'KEY_OPTION':[k,None]})


def put(k,v):
    return block('data_setvariableto',{'VARIABLE':[variables[k][0],k]},VALUE=v)


def rtc(op,**args):
    return block(ext+op,PEER='peer',**args)


def state():
    return put('state',rtc('connectionState'))


def eq(a,b):
    return block('operator_equals',OPERAND1=a,OPERAND2=b)


def both(a,b):
    return block('operator_and',OPERAND1=a,OPERAND2=b)


def guard(cond,*nodes):
    return block('control_if',CONDITION=cond,SUBSTACK=chain(*nodes))


def send(code):
    return rtc('sendEvent',TYPE='event',CHANNEL='desk',PAYLOAD='['+str(code)+']')


def done():
    return block('data_changevariableby',{'VARIABLE':['完了','count']},VALUE=1)


def free():
    return eq('pending',0)


def close():
    return [rtc('closePeer'),block(ext+'clearMessages'),put('pending',0),put('role','未選択'),state()]


# Leave room for arguments shown on the right (the editor's automatic argument layout).
script(30,30,block('event_whenflagclicked'),*close(),block(ext+'setIceMode',MODE='lan'),
       put('count',0),put('note','来場者はO、案内係はA'),
       block('control_forever',SUBSTACK=chain(block('control_wait',DURATION='0.5'),state())))
script(30,830,key('x'),*close(),put('note','切断。再接続は双方で緑の旗'),
       block('control_stop',{'STOP_OPTION':['all',None]}))
script(560,30,key('o'),guard(eq('role','未選択'),put('role','来場者'),put('note','準備中'),
       rtc('createOffer'),put('note','offer code を案内係へ')))
script(560,430,rtc('getOffer'))
script(560,520,key('a'),guard(eq('role','未選択'),put('role','案内係'),
       block('sensing_askandwait',QUESTION='来場者の offer code を貼り付ける'),
       rtc('acceptOffer',CODE=block('sensing_answer')),put('note','answer code を来場者へ')))
script(560,920,rtc('getAnswer'))
script(560,1010,key('f'),guard(both(eq('role','来場者'),eq('note','offer code を案内係へ')),
       block('sensing_askandwait',QUESTION='案内係の answer code を貼り付ける'),
       rtc('acceptAnswer',CODE=block('sensing_answer')),put('note','connected で 1 または 2')))
questions = ['入口はどこ？','上映は何時？']
answers = ['入口は東口です','上映は14時です']
for i in (1,2):
    script(1120,30+700*(i-1),key(str(i)),state(),
           guard(both(eq('state','connected'),both(eq('role','来場者'),free())),
                 put('pending',i),put('note',questions[i-1]+'　返信待ち'),send(i)))
script(1120,1430,key('r'),state(),guard(both(eq('state','connected'),eq('role','案内係')),
       *[guard(eq('pending',i),send(i+10),put('note',answers[i-1]+'　送信済み'),put('pending',0),done())
         for i in (1,2)]))
# Match the complete JSON value. Never display or execute received text.
def matches(i):
    return eq(block(ext+'networkMessagePayload'),'['+str(i)+']')


script(1850,30,block(ext+'whenReceiveNetworkMessage',{'MESSAGE':['event',None]}),
       guard(both(eq(block(ext+'networkMessageChannel'),'desk'),eq(block(ext+'networkMessagePeer'),'peer')),
             guard(both(eq('role','案内係'),free()),
                   *[guard(matches(i),put('pending',i),put('note',questions[i-1]+'　Rで返信')) for i in (1,2)]),
             guard(eq('role','来場者'),
                   *[guard(both(eq('pending',i),matches(10+i)),put('note',answers[i-1]),
                           put('pending',0),done()) for i in (1,2)])))
svg = """<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360">
<rect width="480" height="360" fill="#10344a"/><g font-family="sans-serif" fill="#fff">
<text x="18" y="38" font-size="21">プラとモコの上映会　案内所</text>
<text x="18" y="252" font-size="15">来場者　O → F　　案内係　A　　切断　X</text>
<text x="18" y="288" font-size="15">来場者　1 入口はどこ？　2 上映は何時？</text>
<text x="18" y="325" font-size="15">案内係　質問が届いたら R で返信</text>
</g></svg>""".encode()
asset = hashlib.md5(svg,usedforsecurity=False).hexdigest()
stage['costumes'] = [dict(name='案内所',assetId=asset,dataFormat='svg',md5ext=asset+'.svg',
                          bitmapResolution=1,rotationCenterX=240,rotationCenterY=180)]
project['monitors'] = [dict(id=k,mode='default',opcode='data_variable',params={'VARIABLE':v[0]},
                            spriteName=None,value=v[1],width=0,height=0,x=18,y=54+34*i,visible=True,
                            sliderMin=0,sliderMax=10,isDiscrete=True)
                       for i,(k,v) in enumerate(variables.items())]
with ZipFile(Path(__file__).resolve().parents[1]/'docs/network/desk.sb3','w') as bundle:
    bundle.writestr(ZipInfo('project.json'),json.dumps(project,ensure_ascii=False).encode(),ZIP_DEFLATED)
    bundle.writestr(ZipInfo(asset+'.svg'),svg)
