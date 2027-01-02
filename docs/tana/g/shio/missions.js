// 物語・仕事・店
{
const {P,N,CITY,PL,terrain,floorAt,ISL}=W,hy=Math.hypot,PI=Math.PI,R=Math.random,rr=(a,b)=>a+(b-a)*R();
const WHO={ハマ:{h:'#cfcfcf',s:'#f2c9a5',c:'#7a4f86',g:1},レンジ:{h:'#a83a2c',s:'#e8b78f',c:'#3a4b58',b:1},あかり:{h:'#2a1c1a',s:'#f6d7bb',c:'#c93a55',p:1},クジラ警部:{h:'#2b3037',s:'#e8b78f',c:'#24406e',k:1},トビ:{h:'#6a4630',s:'#c98f66',c:'#ff6b4a',g:2},金波社長:{h:'#1a1a1a',s:'#f2c9a5',c:'#c9961a',m:1},社員:{h:'#333',s:'#f2c9a5',c:'#444a55',g:2},しおやの大将:{h:'#fff4e0',s:'#e8b78f',c:'#1d5c8a',b:1},記者サヨリ:{h:'#3b2a20',s:'#f6d7bb',c:'#4f8f6c',g:1},あなた:{h:'#231c1a',s:'#f2c9a5',c:'#d9482b'},無線:{h:'#2b3037',s:'#c98f66',c:'#24406e',k:1},お客:{h:'#6a4630',s:'#f2c9a5',c:'#5bb0bd'}};
const pl=(id,dx=0,dz=0)=>[PL[id].x+dx,PL[id].z+dz];
// 手順の種類 → 説明は runner を見る
const ST=[
{t:'帰ってきた孫',at:'office',who:'ハマ',yen:1500,s:[
 {k:'say',l:[['ハマ','おかえり。じいさんの「なんでも屋」、本当に継ぐんだね。'],['ハマ','この街は「のりあい協定」の街さ。乗り物はみんなのもの。空いていても走っていても、頼めば貸してくれる。'],['ハマ','ただし、あんまり乱暴に走ると、警ら隊がとんでくるよ。'],['ハマ','まずは表のスクーターで、うどんの「しおや」へ顔を出しておいで。']]},
 {k:'ride',v:'scoot',at:[113,565,PI/2],c:'#ff6b4a',txt:'スクーターに乗ろう'},{k:'go',to:pl('udon'),mv:1,txt:'「うどん しおや」へ行こう'},
 {k:'say',l:[['しおやの大将','おお、源さんのお孫さんか！ じいさんには、店の屋根から金庫の中のネコまで、何でも助けてもらった。'],['しおやの大将','さっそくだが、午後の出前をたのめるかい。いや、まずはハマさんに報告だな。']]},
 {k:'go',to:pl('office'),txt:'「なんでも屋」に戻ろう'},{k:'say',l:[['ハマ','いい顔になったね。仕事は地図に出る「！」が目印。困ったら右上の連絡帳をひらくんだよ。']]}]},
{t:'のびる前に',at:'udon',who:'しおやの大将',yen:2200,s:[
 {k:'say',l:[['しおやの大将','出前が三つ重なった。うどんは時間との勝負だ。'],['しおやの大将','のびたら、うどんじゃなくてロープになっちまう！']]},
 {k:'ride',v:'scoot',at:[270,PL.udon.z+9.4,PI/2],c:'#1d5c8a',txt:'出前のスクーターに乗ろう'},
 {k:'pts',l:[pl('clinic'),pl('theater'),pl('print')],t:150,mv:1,stop:1,txt:'うどんを届けよう'},{k:'say',l:[['記者サヨリ','わあ、湯気が立ってる！ あなたが新しいなんでも屋さん？ 今度、取材させてね。']]}]},
{t:'金魚は急がない',at:'pet',who:'あかり',yen:2600,s:[
 {k:'say',l:[['あかり','お祭りの金魚を、中央公園まで運んでほしいの。八十八ひき！'],['あかり','ゆれるとみんな目を回しちゃう。ぶつけないで、そーっとね。']]},
 {k:'ride',v:'van',at:[104,PL.pet.z+9.4,PI/2],c:'#c93a55',txt:'金魚の車に乗ろう'},{k:'go',to:pl('park'),mv:1,frag:38,txt:'金魚をそっと中央公園へ'},
 {k:'say',l:[['あかり','みんな元気！ ありがとう。'],['あかり','お祭りの夜は、昔は沖の灯台が街を照らしたんだって。源じいちゃんが灯台守だったころ。'],['あかり','でも金波開発が灯台を買って、こわしちゃうってうわさなの……。']]}]},
{t:'とまらない移動パン屋',at:'garage',who:'レンジ',yen:3200,s:[
 {k:'say',l:[['レンジ','よう、整備のレンジだ。ちょうどいい、大変なんだよ。'],['レンジ','移動パン屋の自動運転を直してたら、パンを積んだまま走っていっちまった！'],['レンジ','近くにぴったり付けば、無線で止められる。頼む、焼きたてのうちに！']]},
 {k:'ride',v:'sedan',at:[346,PL.garage.z+9.4,PI/2],c:'#2a5f9e',txt:'車に乗ろう'},
 {k:'chase',v:'van',c:'#e4b43c',from:[[5,10],[6,10]],via:[[6,10],[6,7],[9,7],[9,3],[4,3],[4,9]],sp:17,need:9,txt:'パン屋の車のすぐ近くを走ろう',lab:'無線'},
 {k:'say',l:[['レンジ','止まった！ いい腕してるな。'],['レンジ','ひとつ教えとく。車がボロボロになったら「スパナ堂」へ。追われてるときは「あわあわ」で洗車だ。見ちがえて、誰もわからなくなる。']]}]},
{t:'黒い車のあと',at:'print',who:'記者サヨリ',yen:3600,s:[
 {k:'say',l:[['記者サヨリ','金波開発の動きが怪しいの。灯台の買い取り書類に、おかしな所がある。'],['記者サヨリ','これから黒い車が出るわ。気づかれないように、あとをつけて。近すぎても遠すぎてもだめ。']]},
 {k:'ride',v:'kei',at:[666,PL.print.z+9.4,PI/2],c:'#8fc1cf',txt:'目立たない車に乗ろう'},
 {k:'tail',v:'classic',c:'#1b1d22',from:[[9,7],[9,8]],via:[[9,8],[9,9],[6,9],[6,10],[3,10],[3,12],[2,12]],sp:11,txt:'黒い車のあとをつけよう'},
 {k:'say',l:[['社員','……レンズは今夜、西港の倉庫に運ぶ。灯台が光らなければ、こわす理由ができる。'],['あなた','（灯台のレンズを……はずすつもりだ）'],['記者サヨリ','大ニュースね。でも証拠がいるわ。']]}]},
{t:'朝いちの落としもの',at:'pier',who:'トビ',yen:3800,s:[
 {k:'say',l:[['トビ','空と海の運び屋、トビだ。桟橋の荷が波にさらわれてな。'],['トビ','木箱が六つ、湾に浮いてる。船で拾ってきてくれ。船は桟橋の横にある。']]},
 {k:'ride',v:'boat',at:[448.6,1030,0],txt:'桟橋の船に乗ろう'},{k:'pts',l:[[520,1090],[640,1120],[760,1060],[880,1110],[1000,1130],[930,1050]],t:130,mv:1,r:9,vis:'crate',txt:'浮いている木箱を拾おう'},
 {k:'pts',l:[[452,1036]],mv:1,r:16,txt:'桟橋に戻ろう'},{k:'say',l:[['トビ','全部そろった！ お礼に、とんぼ二号の鍵を貸そう。「空の駅」に置いてある。'],['トビ','飛びたくなったら、いつでもどうぞ。']]}]},
{t:'汐鳴ぐるり杯',at:'station',who:'レンジ',yen:5000,s:[
 {k:'say',l:[['レンジ','年に一度の公道レース、ぐるり杯だ。警ら隊のお墨つき、今日だけは飛ばしていい。'],['レンジ','金波のドラ息子も出る。負けるなよ。3位までに入れば、灯台のために使える賞金が出る。']]},
 {k:'ride',v:'sport',at:[426,PL.station.z+9.4,PI/2],c:'#ff6b4a',txt:'レースカーに乗ろう'},{k:'race',n:[[6,5],[8,5],[8,2],[10,2],[10,6],[10,9],[7,9],[7,12],[4,12],[4,9],[2,9],[2,5],[6,5]],riv:4,top:3,sp:23},
 {k:'say',l:[['レンジ','やったな！ 街じゅうが沸いてるぞ。']]}]},
{t:'逃げる役、募集中',at:'koban',who:'クジラ警部',yen:4500,s:[
 {k:'say',l:[['クジラ警部','警ら隊のクジラである。きみの走りは、よく知っている。いろいろな意味で。'],['クジラ警部','本日は追跡訓練を行う。きみには逃げる役をお願いしたい。本気で逃げてくれたまえ。'],['クジラ警部','見えない所にしばらく隠れれば、きみの勝ちだ。']]},
 {k:'ride',v:'sedan',at:[586,PL.koban.z+9.4,PI/2],c:'#dd7a3b',txt:'訓練の車に乗ろう'},{k:'esc',n:2.4,txt:'警ら隊から逃げきろう'},
 {k:'say',l:[['クジラ警部','見事である……。部下には、もっと走らせておく。'],['クジラ警部','灯台の件？ 証拠があれば、警ら隊は動く。約束しよう。']]}]},
{t:'空に舞った図面',at:'heli',who:'トビ',yen:6000,s:[
 {k:'say',l:[['トビ','金波の工事図面が、強風で空に舞い上がった。あれが証拠になる！'],['トビ','とんぼ二号で追いかけよう。右の「上」で上がって、スティックを前へ倒すと進む。']]},
 {k:'ride',v:'heli',at:[680,830,PI],txt:'とんぼ二号に乗ろう'},{k:'pts',l:[[640,740,45],[560,640,70],[470,540,60],[560,420,100],[690,330,95],[800,430,60]],mv:1,r:13,t:190,vis:'page',txt:'空の図面を集めよう'},
 {k:'pts',l:[[680,830]],mv:1,r:12,land:1,txt:'空の駅に着陸しよう'},{k:'say',l:[['記者サヨリ','見て。灯台のあとに「二十四時間かがやく大浴場ホテル」。街の誰にも知らせていないわ。'],['記者サヨリ','明日の一面、決まりね。']]}]},
{t:'レンズを追え',at:'port',who:'記者サヨリ',yen:7000,s:[
 {k:'say',l:[['記者サヨリ','レンズを積んだトラックが出たわ！ 島の外へ運び出すつもりよ。'],['クジラ警部','（無線）許可する。近くに付いて、停止信号を送りたまえ！']]},
 {k:'ride',v:'cop',at:[186,PL.port.z+9.2-2,PI/2],txt:'警らカーを借りよう'},{k:'chase',v:'truck',c:'#d8d2c0',from:[[3,12],[4,12]],via:[[4,12],[7,12],[7,9],[11,9],[11,5],[8,5],[8,2],[4,2],[4,6],[1,6],[1,11],[4,11]],sp:20,need:14,txt:'トラックのすぐ近くを走ろう',lab:'停止信号'},
 {k:'say',l:[['社員','ま、待ってくれ。会社の命令で……。いや、すまなかった。'],['あなた','レンズは無事だ。ひびひとつない。']]},
 {k:'ride',v:'truck',at:null,c:'#d8d2c0',txt:'レンズのトラックに乗ろう'},{k:'go',to:pl('garage'),mv:1,frag:60,txt:'レンズをそっとスパナ堂へ'},{k:'say',l:[['レンジ','こいつは骨だな。でも、祭りの夜までに必ずみがき上げる。']]}]},
{t:'社長の忘れもの',at:'gold',who:'金波社長',yen:8000,s:[
 {k:'say',l:[['金波社長','新聞を見たよ。ずいぶん派手にやってくれたな。'],['金波社長','……ひとつ、仕事をたのみたい。仕事なら、相手は選ばないんだろう？'],['金波社長','子どものころに父と埋めた缶が、汐見の社にある。日が暮れる前に、持ってきてくれ。']]},
 {k:'go',to:pl('shrine'),t:110,txt:'汐見の社へ急ごう'},{k:'go',to:[240,61],r:4,foot:1,txt:'歩いて本殿の前まで行こう'},
 {k:'say',l:[['あなた','（さびた缶の中に、古い写真。灯台の下で笑う、父と子……）'],['あなた','（裏に字がある。「嵐の夜、灯に助けられた。源さん、ありがとう」）']]},
 {k:'go',to:pl('gold'),t:120,txt:'金波開発へ届けよう'},{k:'say',l:[['金波社長','……そうか。父の船を助けたのは、あの灯台だったか。'],['金波社長','わたしは、いちばん明るい街を作りたかったんだ。父が迷わず帰れるように。'],['金波社長','工事は中止だ。灯台を、たのむ。']]}]},
{t:'灯をともせ',at:'garage',who:'レンジ',yen:20000,s:[
 {k:'fx',f:()=>{G.clock=19.2;G.rainT=400;G.wet=0}},{k:'say',l:[['レンジ','レンズ、仕上がったぞ。ところが一大事だ。沖に霧が出て、漁船がまだ帰っていない。'],['レンジ','祭りどころじゃない。今すぐ灯台に灯をともすんだ！']]},
 {k:'ride',v:'truck',at:[340,PL.garage.z+9.2,PI/2],c:'#ff6b4a',txt:'レンズを積んだトラックに乗ろう'},{k:'go',to:pl('pier'),mv:1,t:120,frag:75,txt:'大桟橋へ急ごう'},
 {k:'say',l:[['クジラ警部','桟橋までの道はあけておいた。船はこれを使いたまえ。敬礼！']]},{k:'ride',v:'boat',at:[448.6,1030,0],txt:'船に乗ろう'},
 {k:'pts',l:[[620,1100],[860,1130],[1097,1096]],mv:1,r:15,t:130,txt:'沖の灯台へ渡ろう'},{k:'go',to:[ISL.x,ISL.z+7],r:6,foot:1,txt:'灯台の入り口へ'},
 {k:'fx',f:()=>{S.light=1;C.on('light')}},{k:'say',l:[['あなた','（レンズをはめて、重いレバーを引く。……ついた）'],['無線','こちら第三かもめ丸！ 見えたぞ、灯りだ！ みんな帰れる！'],['金波社長','……きれいだな。どんなネオンより、ずっと。'],['ハマ','じいさんも見てるよ。いや、見えすぎて、まぶしがってるね。'],['あかり','花火、はじまるよ！']]},{k:'fx',f:()=>C.on('ending')}]},
// ---- 祭りのあと（第二部）
{t:'やり残し帳',at:'office',who:'ハマ',yen:9000,s:[
 {k:'say',l:[['ハマ','祭りの片づけをしていたら、こんなものが出てきたよ。源さんの字だ。'],['あなた','（表紙に「やり残し帳」。用事が五つ、鉛筆で書いてある）'],['ハマ','一つ目。「かりっぱなしのものを、返すこと」。傘と、ラジオと、弁当箱。……あの人らしいねえ。']]},
 {k:'ride',v:'kei',at:[113,565,PI/2],c:'#e4b43c',txt:'源さんの軽に乗ろう'},{k:'pts',l:[pl('sento'),pl('clinic'),pl('cafe')],mv:1,stop:1,t:230,txt:'借りたものを返しに行こう'},
 {k:'say',l:[['しおやの大将','（電話）おう、弁当箱はうちのだ！ 喫茶に置いてきた？ いいよ、いいよ、そこで使ってもらえ。'],['あなた','残りは、四つ。']]}]},
{t:'空の郵便受け',at:'heli',who:'トビ',yen:11000,s:[
 {k:'say',l:[['トビ','二つ目は「空にあげた手紙を、ひろうこと」か。……ああ、あれだ。'],['トビ','二十年前の祭りで、街じゅうの子が風船に手紙をつけて飛ばした。ぜんぶ、高い所に引っかかっちまってな。'],['トビ','源さんは「おれが取ってくる」と約束してた。とんぼ二号なら、とどく。']]},
 {k:'ride',v:'heli',at:[680,830,PI],txt:'とんぼ二号に乗ろう'},{k:'pts',l:[[760,700,60],[880,560,85],[760,430,105],[600,330,90],[420,430,70],[390,640,55],[520,780,80]],mv:1,r:14,t:270,vis:'page',txt:'風船の手紙をひろおう'},{k:'pts',l:[[680,830]],mv:1,r:12,land:1,txt:'空の駅に着陸しよう'},
 {k:'say',l:[['トビ','七通、ぜんぶあった。どれどれ。「うちゅうひこうしになる　トビ」……。'],['トビ','読むなよ。……まあ、半分くらいは、なったかな。']]}]},
{t:'終点のないバス',at:'station',who:'あかり',yen:13000,s:[
 {k:'say',l:[['あかり','三つ目は「みんなで、海を見に行くこと」。源じいちゃん、バスを一台予約したままだったの。二十年も！'],['あかり','声をかけたら、みんな来るって。ひとりずつ、むかえに行こう。ゆれないように、お願いね。']]},
 {k:'ride',v:'bus',at:[426,PL.station.z+9.4,PI/2],txt:'バスに乗ろう'},{k:'pts',l:[pl('theater'),pl('udon'),pl('taxi'),pl('koban')],mv:1,stop:1,r:8,frag:150,t:330,txt:'みんなをむかえに行こう'},{k:'go',to:pl('pier',0,-12),mv:1,r:9,frag:150,txt:'大桟橋へ行こう'},
 {k:'say',l:[['クジラ警部','本日は非番である。……海は、いいな。'],['しおやの大将','うどん、十人前もってきたぞ！ のびる前に食え！'],['あかり','ねえ。源じいちゃん、ひとりで見に来るのが、さびしかったのかな。'],['あなた','（四つ目は「毎朝の花の人に、お礼を言うこと」。……だれのことだろう）']]}]},
{t:'花の人',at:'print',who:'記者サヨリ',yen:15000,s:[
 {k:'say',l:[['記者サヨリ','毎朝だれかが、灯台の見える桟橋に花を置いていくの。二十年、一日も休まずに。'],['記者サヨリ','記事にはしないわ。でも、源さんのお礼は、とどけなくちゃ。車のあとを、そっとついて行って。']]},
 {k:'ride',v:'kei',at:[666,PL.print.z+9.4,PI/2],c:'#8fc1cf',txt:'目立たない車に乗ろう'},
 {k:'tail',v:'classic',c:'#7d3550',from:[[9,7],[9,8]],via:[[9,8],[9,10],[7,10],[7,11],[5,11],[5,12]],sp:11,txt:'花をのせた車のあとをつけよう'},
 {k:'say',l:[['金波社長','……見つかってしまったか。'],['金波社長','父の船が助かった日から、ずっとだ。礼を言う勇気がなくて、花だけ置いて帰っていた。'],['あなた','「源さんから、伝言です。毎朝、花をありがとう。ずっと見ていました」'],['金波社長','……そうか。見えていたか。あそこからは、街じゅうが見えるものな。']]}]},
{t:'さいごの配達',at:'pier',who:'ハマ',yen:30000,s:[
 {k:'fx',f:()=>{G.clock=4.4;G.rainT=400;G.wet=0}},{k:'say',l:[['ハマ','五つ目は、これだけさ。「孫に、朝の海を見せること」。'],['ハマ','やり残したんじゃない。あんたが来るのを、待ってたんだねえ。'],['ハマ','ほら、夜が明ける。みんなから、灯台あての荷物もあずかってるよ。船を出しな。']]},
 {k:'ride',v:'boat',at:[448.6,1030,0],txt:'船に乗ろう'},{k:'pts',l:[[600,1090],[760,1060],[900,1120]],mv:1,r:10,vis:'crate',txt:'沖でみんなの荷物を受けとろう'},{k:'pts',l:[[1097,1096]],mv:1,r:15,txt:'沖の灯台へ渡ろう'},{k:'go',to:[ISL.x,ISL.z+7],r:6,foot:1,txt:'灯台の入り口へ'},
 {k:'fx',f:()=>{G.clock=5.6}},{k:'say',l:[['あなた','（荷物をあける。大将のうどん、あかりの金魚の絵、レンジがみがいた予備のレンズ）'],['あなた','（海のむこうが、すこしずつ明るくなる。街の窓が、ひとつずつ光りはじめる）'],['あなた','（やり残し帳のさいごに、線を一本ひいた。それから、新しいページに、自分の用事を書いた）'],['無線','こちら第三かもめ丸。おはよう、灯台。今日もいい朝だ。']]},{k:'fx',f:()=>C.on('ending',2)}]},
// ---- 島の百年（第三部）
{t:'百年の写真帖',at:'print',who:'記者サヨリ',yen:16000,s:[
 {k:'say',l:[['記者サヨリ','なんでも屋さん、力をかして。この島に橋と港ができて、ことしで百年なの。'],['記者サヨリ','お祝いに写真帖を作るんだけど、古い写真を貸してくれる人が、あちこちにいてね。'],['記者サヨリ','アルバムは重いから、ぶつけないように。三軒、お願い！']]},
 {k:'ride',v:'bike',at:[666,PL.print.z+9.4,PI/2],c:'#3f7f6b',txt:'新聞社のバイクに乗ろう'},{k:'pts',l:[pl('theater'),pl('clinic'),pl('sento')],mv:1,stop:1,frag:90,t:230,txt:'古い写真を借りに行こう'},{k:'go',to:pl('print'),mv:1,frag:90,txt:'汐鳴新報に戻ろう'},
 {k:'say',l:[['記者サヨリ','わあ、いい写真ばっかり。……あれ？ ねえ、これを見て。'],['あなた','（どの写真にも、すみっこに、同じ車が写っている。水色の、丸っこい車だ）'],['記者サヨリ','こんな車、島で見たことないわ。だれのかしら。……それと、これ。源さんのカメラ。診療所の先生が、あなたにって。'],['記者サヨリ','「いまの島」も、撮ってきてくれない？ 十二か所の手がかりは、連絡帳の「記録」に入れておくわ。']]}]},
{t:'みずいろ号',at:'garage2',who:'レンジ',yen:18000,s:[
 {k:'say',l:[['レンジ','水色の車？ それ、「みずいろ号」だよ！ 島にいちばん最初に来た車だ。親方に何度も聞かされた。'],['レンジ','じつは北の店の奥に、ボディだけ残ってる。エンジンは、行方しれず……だったんだが。'],['レンジ','けさ、古物商のトラックが積んでいったらしい！ 島の外に売られちまう前に、止めてくれ！']]},
 {k:'ride',v:'sport',at:[746,PL.garage2.z+9.4,PI/2],c:'#8fc1cf',txt:'速い車に乗ろう'},
 {k:'chase',v:'truck',c:'#7d3550',from:[[10,3],[11,3]],via:[[11,3],[11,6],[8,6],[8,3],[5,3],[5,7],[2,7],[2,10],[7,10],[7,6]],sp:21,need:13,txt:'古物商のトラックのすぐ近くを走ろう',lab:'よびかけ'},
 {k:'say',l:[['お客','え、島のいちばん車のエンジン？ ただの鉄のかたまりだと思って、千円で買ったんだが。'],['お客','……なら、千円で返すよ。そのかわり、走るところを見せておくれ。']]},
 {k:'ride',v:'truck',at:null,c:'#7d3550',txt:'エンジンを積んだトラックに乗ろう'},{k:'go',to:pl('garage2'),mv:1,frag:60,txt:'エンジンを、そっと北のスパナ堂へ'},
 {k:'say',l:[['レンジ','こいつだ……。でも、かんじんの部品が六つ、足りない。箱に「海」って書いてあるぞ。なんだ、これ。']]}]},
{t:'海にしまった部品',at:'pier',who:'トビ',yen:19000,s:[
 {k:'say',l:[['トビ','その字は、源さんだ。昔、大きな嵐の前に、大事なものを樽につめて、沖の浮きに結びつけた。'],['トビ','「海が、いちばん広い蔵だ」ってな。……で、そのまま忘れた。そういう人だ。'],['トビ','浮きは六つ。潮が変わる前に、ひとまわりしてきてくれ。']]},
 {k:'ride',v:'boat',at:[448.6,1030,0],txt:'桟橋の船に乗ろう'},{k:'pts',l:[[380,1100],[560,1150],[740,1100],[900,1160],[1010,1070],[820,1050]],t:175,mv:1,r:9,vis:'crate',txt:'樽を引き上げよう'},{k:'pts',l:[[452,1036]],mv:1,r:16,txt:'桟橋に戻ろう'},
 {k:'say',l:[['トビ','六つとも、油紙でぐるぐる巻きだ。さびひとつない。'],['あなた','（紙のうらに、字がある。「みずいろへ。つぎの運転手が来るまで、おやすみ」）'],['トビ','……次の運転手ってのは、だれのことだろうな。']]}]},
{t:'空からの一枚',at:'heli',who:'記者サヨリ',yen:21000,s:[
 {k:'say',l:[['記者サヨリ','表紙の写真は、空からって決めてるの。島ぜんぶが、ひと目で見えるところ。'],['トビ','いちばんいい場所は、おれが知ってる。六つの点を、順にまわれ。タワーより高く上がるぞ。']]},
 {k:'ride',v:'heli',at:[680,830,PI],txt:'とんぼ二号に乗ろう'},{k:'pts',l:[[820,640,80],[880,380,105],[620,180,110],[320,300,112],[220,620,95],[480,820,80]],mv:1,r:15,t:280,vis:'page',txt:'空の撮影点をまわろう'},{k:'pts',l:[[680,830]],mv:1,r:12,land:1,txt:'空の駅に着陸しよう'},
 {k:'say',l:[['記者サヨリ','撮れた！ 見て。百年前の地図と、海岸の形がおんなじ。'],['記者サヨリ','変わったのは、道と、屋根と、灯りの数。……こんなに、ふえたのね。']]}]},
{t:'百年パレード',at:'garage2',who:'レンジ',yen:60000,s:[
 {k:'fx',f:()=>{G.clock=15.6;G.rainT=500;G.wet=0}},{k:'say',l:[['レンジ','できたぞ。みずいろ号だ。百年前の音が、ちゃんとする。'],['レンジ','パレードの運転手は……源さんの紙に、書いてあったろ。「つぎの運転手」。おまえさんだよ。'],['あかり','島のみんなを、ひとりずつ乗せて回るの！ そっとね。百さいだからね！']]},
 {k:'ride',v:'classic',at:[746,PL.garage2.z+9.4,PI/2],c:'#7fd0e6',txt:'みずいろ号に乗ろう'},
 {k:'pts',l:[pl('gold'),pl('cafe'),pl('koban')],mv:1,stop:1,r:8,frag:110,t:300,txt:'沿道のみんなに、あいさつしよう'},
 {k:'say',l:[['金波社長','父の写真にも、この車が写っていたよ。……乗せてもらっても、いいかね。'],['クジラ警部','道は、ぜんぶあけてある。時速二十キロで、追いかけさせていただく！']]},
 {k:'pts',l:[pl('udon'),pl('pet'),pl('office')],mv:1,stop:1,r:8,frag:110,t:280,txt:'南の通りも、ひとまわりしよう'},{k:'go',to:pl('pier',0,-12),mv:1,r:9,frag:110,txt:'みんなの待つ、大桟橋へ'},
 {k:'fx',f:()=>{G.clock=18.6}},{k:'say',l:[['ハマ','おかえり、みずいろ号。……わたしはね、この車で、源さんに島を案内してもらったんだよ。'],['ハマ','となりの席で「次は、あんたの番だ」って言われて、断ったのさ。運転は、こわくてね。'],['記者サヨリ','はい、みんな、こっち向いて！ 写真帖の、さいごの頁よ！'],['あなた','（百年目の写真。すみっこではなく、まん中に、水色の車が写っている）']]},{k:'fx',f:()=>C.on('ending',3)}]}];
// ---- 島の写真帖。[場所の番号に使うので順番を変えない] x,z,広さ,題,手がかり,いちばんきれいな時刻（から,まで,よび名）
const SH=[['light',12,'沖の灯台','島でいちばん、遠くまで見える目のもと。船で渡って',19,5,'夜'],['shrine',10,'汐見の社','石段の上の、風の通り道。カギの缶がうまっていた所',5,9,'朝'],['wheel',12,'大観覧車','ゆっくり回る、いちばん大きな輪の下で',19,5,'夜'],['pier',12,'大桟橋','海へまっすぐのびる道の、つけねに立って',16,19,'夕方'],['beach',14,'夕凪の浜','島の東のはし。波が、ささやく所',5,9,'朝'],['park',12,'中央公園','金魚たちが、お祭りを待っていた緑',9,16,'昼'],['hill',14,'山手の坂','北のほう、いちばん急な坂の上で、ふりむいて',16,19,'夕方'],['north',12,'北の岬道','島の、いちばん北の道。海しか見えない',5,9,'朝'],['heli',12,'空の駅','とんぼが、羽を休める広場',16,19,'夕方'],['port',12,'西港の倉庫','レンズが、ひと晩かくされていた所',19,5,'夜'],['tower',12,'汐鳴タワー','見上げると、首がいたくなる所の足もと',9,16,'昼'],['station',12,'バスの駅','終点のないバスが、走りだした所',16,19,'夕方']];
const shNear=()=>{const m=G.me;return SH.findIndex(q=>{const p=PL[q[0]];return hy(p.x-m.x,p.z-m.z)<q[1]&&m.y<terrain(m.x,m.z)+4})},shBest=q=>{const h=G.clock;return q[4]<q[5]?h>=q[4]&&h<q[5]:h>=q[4]||h<q[5]};
function shot(i){const q=SH[i],b=shBest(q)?2:1,o=S.ph[i]||0;S.ph[i]=Math.max(o,b);C.on('photo',i);if(!o)C.pay(1500,'写真「'+q[2]+'」');if(b===2&&o<2)C.pay(1500,'いちばんきれいな時刻の一枚');if(b<2)C.on('toast',`${q[6]}に撮ると、もっときれいかも`);const n=Object.keys(S.ph).length,g=Object.values(S.ph).filter(v=>v>1).length;if(n===12&&!S.phA){S.phA=1;C.pay(20000,'写真帖が、ぜんぶうまった！')}if(g===12&&!S.phB){S.phB=1;C.pay(50000,'十二枚とも、いちばんの時刻！')}C.keep()}
// ---- お店（買うと売り上げが入る）
const SHOP=[['pet',9000,350],['udon',15000,600],['sento',26000,1050],['cafe',42000,1700],['taxi',65000,2600],['theater',110000,4500],['wheel',180000,7500],['tower',400000,17000]];
const RACE=[{id:'r1',t:'浜風サーキット',at:'beach2',x:11*P+40,z:6*P-3.6,n:[[12,6],[12,9],[9,9],[9,4],[12,4],[12,6]],riv:3,sp:22,yen:4000},{id:'r2',t:'山手ヒルクライム',x:4*P+40,z:3*P-3.6,n:[[5,3],[5,0],[2,0],[2,2],[0,2],[0,5],[3,5],[3,3],[5,3]],riv:3,sp:22.5,yen:5000},{id:'r3',t:'西港ナイトラン',x:3*P+40,z:10*P-3.6,n:[[4,10],[4,12],[0,12],[0,9],[6,9],[6,11],[4,11],[4,10]],riv:4,sp:24,yen:6000},{id:'r4',t:'島ひとまわり耐久',x:9*P+40,z:11*P-3.6,n:[[10,11],[12,11],[12,3],[10,3],[10,1],[7,1],[5,1],[2,1],[1,3],[1,6],[3,6],[3,9],[1,9],[1,11],[6,11],[9,11]],riv:5,sp:24.5,yen:15000}];
let c=null,mv=null,tv=null,last=80;
const D={dlg:null};// 会話は画面側が出す
const stepOf=()=>c&&c.m.s[c.i];
const expand=n=>{const r=[n[0]];for(let i=1;i<n.length;i++)r.push(...C.bfs(r[r.length-1],n[i]).slice(1));return r};
function start(m,side){if(c)return;c=G.cur={m,i:-1,cp:0,side};G.way=null;C.on('mission',m);next()}
function clean(){if(tv){tv.mission=0;tv.lock=0;if(tv!==mv)C.rm(tv);tv=null}if(c?.riv)for(const v of c.riv)C.rm(v);if(c)c.riv=null;G.quiet=0;G.noHeat=0}
function next(){c.i++;const s=stepOf();c.w=0;c.k=0;c.tl=0;c.ok=0;c.esc=0;c.sus=0;c.stab=c.stab??100;if(!s)return win();
 if(s.k==='say'){G.pause=1;D.dlg={l:s.l,i:0};C.on('say',D.dlg);return}if(s.k==='fx'){s.f();return next()}
 if(s.k==='ride'){c.cp=c.i;const old=mv;if(s.at===null){mv=tv||C.mk(s.v,PL.port.x,PL.port.z,PI/2,{c:s.c});tv=null}else{for(const v of[...G.veh])if(v!==G.me.veh&&hy(v.x-s.at[0],v.z-s.at[1])<7)C.rm(v);mv=G.me.veh&&G.me.veh.k===s.v&&hy(G.me.x-s.at[0],G.me.z-s.at[1])<6?G.me.veh:C.mk(s.v,s.at[0],s.at[1],s.at[2],s.c?{c:s.c}:{})}mv.mission=1;mv.lock=0;mv.ai=null;mv.hold=0;mv.dead=0;mv.hp=mv.K.hp;mv.key=1;if(old&&old!==mv&&old!==G.me.veh){old.mission=0}}
 if(s.t)c.tl=Math.round(s.t*(1+Math.min(4,c.ez||0)*.15));if(s.frag){c.stab=100;c.frag=s.frag}else c.frag=0;
 if(s.k==='chase'||s.k==='tail'){const ns=expand([...s.from,...s.via]),l=C.lane(ns);tv=C.mk(s.v,l[0].x,l[0].z,Math.atan2(l[1].x-l[0].x,l[1].z-l[0].z),{c:s.c,mission:1,lock:1,safe:1});tv.ai={m:'p',pts:l,k:0,sp:s.sp,turn:s.k==='tail'?6:9,end:s.k==='tail',ns,loop:s.k==='chase',soft:s.k==='tail'};clearNear(tv)}
 if(s.k==='race'){const ns=expand(s.n);c.ns=ns;c.pts=ns.slice(1).filter((n,i,l)=>{const a=ns[i],b=ns[i+2];return !b||n[0]-a[0]!==b[0]-n[0]||n[1]-a[1]!==b[1]-n[1]||i%3===2}).map(n=>[n[0]*P,n[1]*P]);G.noHeat=1;G.quiet=1;for(const v of[...G.veh])if(v!==G.me.veh&&!v.mission&&!v.parked)C.rm(v);const l=C.lane(ns),h=Math.atan2(l[1].x-l[0].x,l[1].z-l[0].z),fx=Math.sin(h),fz=Math.cos(h),B={x:ns[0][0]*P,z:ns[0][1]*P};c.riv=[];const pos=i=>{const b=-14-Math.floor(i/2)*9,o=i%2?-3:3;return[B.x+fx*b+fz*o,B.z+fz*b-fx*o]};const pre={x:B.x-fx*60,z:B.z-fz*60};
  for(let i=0;i<s.riv;i++){const[x,z]=pos(i),v=C.mk(['sport','classic','sport','bike','sedan'][i%5],x,z,h,{c:['#c9961a','#7d3550','#3f7f6b','#2b3037'][i%4],mission:1,lock:1,safe:1});const o=[1.6,3.4,2.4,4.2][i%4];v.ai={m:'p',pts:[{x,z},...C.lane(ns,o)],k:0,sp:s.sp+[3,1.2,-.6,-2.6][i%4],turn:[10.5,10,9.6,9][i%4],race:1};v.hold=1;v.prog=0;c.riv.push(v)}
  const[x,z]=pos(s.riv),v=G.me.veh;v.x=x;v.z=z;v.y=floorAt(x,z);v.yaw=h;v.vx=v.vz=0;v.hold=1;G.cam=h;v.hp=v.K.hp;v.dead=0;c.cnt=3.6;c.place=s.riv+1}
 if(s.k==='esc'){c.esc=1;G.heat=Math.max(1.2,s.n-(c.ez||0)*.5);G.calm=0;C.on('heat',Math.floor(s.n))}
 C.on('step',s)}
const clearNear=v=>{for(const o of[...G.veh])if(o!==v&&o!==G.me.veh&&!o.mission&&hy(o.x-v.x,o.z-v.z)<14)C.rm(o)};
function win(){const m=c.m,side=c.side;last=c.stab??80;clean();G.cur=null;c=null;if(mv){mv.mission=0;mv=null}C.clearHeat();if(side){S.jobs++;if(m.done)m.done();else C.pay(m.yen,m.t)}else{S.m++;giver();C.pay(m.yen,m.t);if(m.t==='朝いちの落としもの')S.fly=1}C.on('win',m);C.keep()}
function fail(w){if(!c||c.dead)return;c.dead=1;C.on('snd','fail');C.on('fail',{w,side:c.side})}
function quit(){if(!c)return;clean();c=G.cur=null;if(mv){mv.mission=0;mv=null}C.clearHeat();G.pause=0;D.dlg=null;C.on('quit')}
function retry(){const m=c.m,i=c.cp,side=c.side,ez=(c.ez||0)+1;clean();C.clearHeat();if(mv&&mv!==G.me.veh)C.rm(mv);if(G.me.veh){const v=G.me.veh;G.me.veh=null;C.rm(v)}mv=null;c=G.cur={m,i:i-1,cp:i,side,ez};if(m.gen&&i===0)m.s=m.gen();G.pause=0;const s=m.s[i],a=s.at||(m.at?[PL[m.at].x,PL[m.at].z,0]:null);if(a)C.put(a[0]+(s.v==='boat'?-9:s.v==='heli'?5:2.6),a[1]+(s.k==='ride'&&s.v!=='boat'&&s.v!=='heli'?2.4:0));next()}
function dlgNext(){const d=D.dlg;if(!d)return;if(++d.i>=d.l.length){D.dlg=null;G.pause=0;C.on('say',null);next()}else C.on('say',d)}
// 衝撃（こわれもの）
function bump(d){if(c&&c.frag&&!c.dead){c.stab=Math.max(0,c.stab-d*3.2);if(c.stab<=0)fail(c.m.t.includes('金魚')?'金魚たちが目を回してしまった':'荷物がこわれてしまった')}}
let pvx=0,pvz=0,pvy=0;
function drive(v,dt){const a=v.ai;if(a.hold)return[0,0,1];if(a.k>=a.pts.length-1){if(a.loop){a.pts=C.lane(expand([a.ns[a.ns.length-2],a.ns[a.ns.length-1],...stepOf().via]));a.k=0}else if(!a.race)return[0,v.sp>.3?-1:0,1];else{v.fin=v.fin||++c.fin||1;return[0,v.sp>.3?-1:0,1]}}
 let[st,tv2]=C.follow(v,a,a.sp,a.turn,dt);if(a.soft)tv2=C.ahead(v,tv2);if(a.race&&G.me.veh){const e=v.prog-(c.prog||0);if(!c.side)tv2*=1-Math.min(5,c.ez||0)*.07;tv2*=e>130?.7:e>50?.86:e<-130?1.1:1}if(a.n>2&&a.k<a.pts.length-1&&!C.near(v,70)){const p=a.pts[a.k+1];v.x=p.x;v.z=p.z;v.y=terrain(p.x,p.z);a.n=0;v.vx=v.vz=0}return C.unstick(v,a,st,tv2,dt)}
function target(){const s=stepOf();if(!s)return null;if(s.k==='ride')return mv&&G.me.veh!==mv?{x:mv.x,z:mv.z,y:mv.y,v:1}:null;if(s.mv&&mv&&G.me.veh!==mv)return{x:mv.x,z:mv.z,y:mv.y,v:1};if(s.k==='go')return{x:s.to[0],z:s.to[1],r:s.r||6};if(s.k==='pts'){const p=s.l[c.k];return p&&{x:p[0],z:p[1],y:p[2],r:s.r||6}}if(s.k==='race'){const p=c.pts[c.k];return p&&{x:p[0],z:p[1],r:12,ck:1}}if(s.k==='chase'||s.k==='tail')return tv&&{x:tv.x,z:tv.z,y:tv.y,v:1};return null}
const progOf=v=>{const a=v.ai;return a.k*40+0};
function tick(dt){if(!c||c.dead)return;const s=stepOf(),m=G.me;if(!s||s.k==='say')return;const t=target(),v=m.veh;
 if(mv&&mv.gone)return fail('大事な乗り物をなくしてしまった');if(mv&&mv.dead&&(s.mv||s.k==='race'||s.k==='chase'||s.k==='tail'))return fail('乗り物がこわれてしまった');
 if(c.tl>0&&!(s.mv&&v!==mv)){c.tl-=dt;if(c.tl<=0)return fail('時間切れ！')}
 if(c.frag&&v&&v===mv){const ax=hy(v.vx-pvx,v.vz-pvz)/dt;c.shk=(c.shk||0)*.9+ax*.1;if(c.shk>13)c.stab-=(c.shk-13)*dt*2.2*(38/c.frag);if(c.stab<=0)return bump(99)}if(v){pvx=v.vx;pvz=v.vz}
 if(s.k==='ride'){if(v===mv)next();return}
 if(s.mv&&v!==mv)return;
 const sp=v?hy(v.vx,v.vz):m.sp;
 if(s.k==='go'){const d=hy(t.x-m.x,t.z-m.z);if(d<(s.r||6)&&sp<(s.foot?99:4)&&!(s.foot&&v))next()}
 else if(s.k==='pts'){const p=s.l[c.k];if(hy(p[0]-m.x,p[1]-m.z)<(s.r||6)&&(p[2]==null||Math.abs(p[2]-m.y)<(s.r||6))&&(!s.stop||sp<4)&&(!s.land||v.gnd&&v.y<9)){c.k++;C.on('snd','get');if(s.stop)C.on('toast',`${c.k}/${s.l.length} 届けた！`);if(c.k>=s.l.length)next()}}
 else if(s.k==='chase'){const d=hy(tv.x-m.x,tv.z-m.z);c.far=d;c.w=Math.max(0,Math.min(1,(c.w||0)+(d<15?dt/s.need:-dt*.03)));if(c.w>=1){tv.ai={hold:1,pts:[],k:0};tv.vx*=.2;tv.vz*=.2;next()}else if(d>230)fail('見失ってしまった')}
 else if(s.k==='tail'){const d=hy(tv.x-m.x,tv.z-m.z);c.far=d;c.sus=Math.max(0,Math.min(1,(c.sus||0)+(d<15?dt*.5:-dt*.12)));if(c.sus>=1)fail('気づかれてしまった');else if(d>150)fail('見失ってしまった');else if(tv.ai.k>=tv.ai.pts.length-1||hy(tv.x-tv.ai.pts[tv.ai.pts.length-1].x,tv.z-tv.ai.pts[tv.ai.pts.length-1].z)<9)next()}
 else if(s.k==='esc'){if(G.heat<=0)next()}
 else if(s.k==='race'){if(c.cnt>0){const o=Math.ceil(c.cnt);c.cnt-=dt;if(Math.ceil(c.cnt)!==o)C.on('count',Math.ceil(c.cnt));if(c.cnt<=0){for(const r of c.riv)r.hold=0;if(v)v.hold=0;c.fin=0;c.rt=0}return}c.rt+=dt;const tot=c.pts.length;const pr=(x,z,k)=>{const p=c.pts[Math.min(k,tot-1)];return k*200-hy(p[0]-x,p[1]-z)};if(hy(t.x-m.x,t.z-m.z)<13){c.k++;C.on('snd','get')}c.prog=pr(m.x,m.z,c.k);let pos=1;for(const r of c.riv){r.ck=r.ck||0;if(r.ck<tot){const p=c.pts[r.ck];if(hy(p[0]-r.x,p[1]-r.z)<16)r.ck++}r.prog=r.ck>=tot?1e6-(r.done=r.done||c.rt):pr(r.x,r.z,r.ck);if(r.prog>c.prog)pos++}c.place=pos;if(c.k>=tot){const q=c.rt;if(s.id){const b=S.best[s.id];if(!b||q<b)S.best[s.id]=Math.round(q*10)/10}if(pos<=s.top){C.on('toast',`${pos}位でゴール！ ${q.toFixed(1)}秒`);next()}else fail(`${pos}位だった。${s.top}位までに入ろう`)}}}
// ---- くり返しできる仕事
const spot=(x,z,a,b)=>{for(let i=0;i<60;i++){const u=rr(20,CITY-20),w=rr(20,CITY-20),d=hy(u-x,w-z);if(d<a||d>b)continue;const r=C.roadNear(u,w),n=W.dist(Math.floor(r.x/P),Math.floor(r.z/P));if(n==='S')continue;return[r.x,r.z]}const r=C.roadNear(x+a,z);return[r.x,r.z]};
const TALK=[['急いでるの、お願い！','ありがとう、間に合った！'],['劇場の幕が上がっちゃう','いい運転だったよ'],['妹の誕生日なんだ','ケーキ、無事だ！'],['海を見ながら行きたいな','きれいな街ですね'],['お風呂の時間に遅れる〜','極楽、極楽'],['初めて来たんです、この島','また来ます！']];
function taxi(){const m=G.me,v=m.veh;if(c||v?.k!=='taxi')return;const a=spot(m.x,m.z,70,220),b=spot(a[0],a[1],220,520),T=TALK[R()*TALK.length|0],d=hy(a[0]-b[0],a[1]-b[1]);mv=v;v.mission=1;start({t:'かもめタクシー',s:[{k:'go',to:a,mv:1,txt:'お客さんを迎えに行こう'},{k:'fx',f:()=>C.on('toast','お客「'+T[0]+'」')},{k:'go',to:b,mv:1,t:Math.round(d/6.5+32),frag:70,txt:'お客さんを目的地へ'}],done:()=>{const run=S.run=(S.run||0)+1,y=Math.round((500+d*3.2+last*4)*(1+Math.min(9,run-1)*.1)/10)*10;C.pay(y,'お客「'+T[1]+'」');C.on('again','taxi')}},1)}
function post(){const m=G.me,v=m.veh;if(c||!v)return;const l=[];let q=[m.x,m.z];for(let i=0;i<5;i++){q=spot(q[0],q[1],110,260);l.push(q)}let d=0,p=[m.x,m.z];for(const e of l){d+=Math.abs(e[0]-p[0])+Math.abs(e[1]-p[1]);p=e}mv=v;v.mission=1;start({t:'まとめて配達',yen:Math.round(d*2.4/10)*10+800,s:[{k:'pts',l,mv:1,stop:1,r:7,t:Math.round(d/7.8+40),txt:'荷物を届けよう'}]},1)}
// 空と海の仕事：とんぼ二号と船でも、くり返しかせげる
function air(){const v=G.me.veh;if(c||!v?.K.heli)return;const l=[];let q=[v.x,v.z],d=0;for(let i=0;i<5;i++){let p;for(let k=0;k<60;k++){p=[rr(120,900),rr(200,820),rr(62,118)];const e=hy(p[0]-q[0],p[1]-q[1]);if(e>140&&e<360)break}d+=hy(p[0]-q[0],p[1]-q[1]);l.push(p);q=p}mv=v;v.mission=1;start({t:'とんぼ空便',yen:Math.round(d*3/10)*10+2500,s:[{k:'pts',l,mv:1,r:15,t:Math.round(d/9+75),vis:'page',txt:'空の荷を受けとろう'},{k:'pts',l:[[680,830]],mv:1,r:12,land:1,txt:'空の駅に着陸しよう'}]},1)}
function sea(){const v=G.me.veh;if(c||!v?.K.boat)return;const l=[];let q=[v.x,v.z],d=0;for(let i=0;i<6;i++){let p=[640,1120];for(let k=0;k<80;k++){const z=[rr(330,1180),rr(1040,1200)],e=hy(z[0]-q[0],z[1]-q[1]);if(e>90&&e<300&&hy(z[0]-ISL.x,z[1]-ISL.z)>70&&[0,.25,.5,.75,1].every(u=>terrain(q[0]+(z[0]-q[0])*u,q[1]+(z[1]-q[1])*u)<-1.6)){p=z;break}}d+=hy(p[0]-q[0],p[1]-q[1]);l.push(p);q=p}mv=v;v.mission=1;start({t:'かもめ海便',yen:Math.round(d*2.6/10)*10+1500,s:[{k:'pts',l,mv:1,r:10,t:Math.round(d/8+45),vis:'crate',txt:'海の荷を受けとろう'},{k:'pts',l:[[452,1036]],mv:1,r:16,txt:'桟橋に戻ろう'}]},1)}
function race(r){if(c)return;const v=G.me.veh;if(!v||v.K.boat||v.K.heli||v.hp<=0)return;mv=v;v.mission=1;start({t:r.t,at:null,yen:S.best[r.id]?Math.round(r.yen*.4):r.yen,s:[{k:'race',id:r.id,n:r.n,riv:r.riv,top:1,sp:r.sp}]},1)}
// いまいる場所でできること
function here(){const m=G.me,v=m.veh;if(c)return null;const d=(p,r=7)=>hy(p.x-m.x,p.z-m.z)<r&&m.y<terrain(m.x,m.z)+3,slow=!v||hy(v.vx,v.vz)<4;if(!slow)return null;const M0=ST[S.m];if(M0&&d(PL[M0.at],8))return{t:'話を聞く',s:M0.t,f:()=>{const n=G.npc;if(n){const a=Math.atan2(n.x-m.x,n.z-m.z);if(!v)m.yaw=a;G.cam=a+.35}start(M0)}};
 for(const w of['garage','garage2'])if(d(PL[w],6.5)&&v&&!v.K.boat&&!v.K.heli&&(v.hp<v.K.hp*.98))return{t:'直してもらう',s:'¥300',f:()=>{if(S.yen<300)return C.on('toast','お金がたりない');S.yen-=300;v.hp=v.K.hp;v.dead=0;C.on('snd','fix');C.on('toast','ぴかぴかに直った')}};
 for(const w of['wash1','wash2'])if(d(PL[w],6.5)&&v&&(G.heat>=1||v.k!=='cop'))return{t:'洗車する',s:G.heat>=1?'¥200・追手をまく':'¥200・色がわり',f:()=>{if(S.yen<200)return C.on('toast','お金がたりない');S.yen-=200;if(!['cop','taxi','bus'].includes(v.k))v.c=A.PAINT[(A.PAINT.indexOf(v.c)+1+(R()*3|0))%A.PAINT.length];v.repaint=1;const h=G.heat>=1;C.clearHeat();C.on('snd','fix');C.on('fx',{x:m.x,y:m.y+1,z:m.z,n:30,k:'soap'});C.on('toast',h?'あわあわで、別の車みたい。追手は行ってしまった':'さっぱりした！')}};
 for(const r of RACE)if(d(r,8)&&v&&!v.K.boat&&!v.K.heli)return{t:'レースに出る',s:r.t,f:()=>race(r)};
 if(S.m>=18){const i=shNear();if(i>=0&&(S.ph[i]||0)<(shBest(SH[i])?2:1))return{t:'写真をとる',s:SH[i][2],f:()=>shot(i)}}
 for(const[id,y,n]of SHOP)if(!S.own[id]&&d(PL[id],7)&&S.m>=3)return{t:'お店を買う',s:PL[id].n+' ¥'+y.toLocaleString(),f:()=>{if(S.yen<y)return C.on('toast',`あと ¥${(y-S.yen).toLocaleString()} たりない`);S.yen-=y;S.own[id]=1;C.on('snd','win');C.on('toast',`${PL[id].n} のオーナーになった！ 2分半ごとに ¥${n}`);C.keep()}};
 if(v?.K.heli&&v.gnd&&S.fly)return{t:'空便をはこぶ',s:'5か所',f:air};if(v?.K.boat&&S.m>=6)return{t:'海便をはこぶ',s:'6か所',f:sea};if(v?.k==='taxi')return{t:'営業する',s:'タクシー',f:taxi};if(v&&['scoot','van','truck','kei'].includes(v.k))return{t:'配達する',s:'5けん',f:post};return null}
const income=()=>SHOP.reduce((a,[id,,n])=>a+(S.own[id]?n:0),0);
function call(k){if(S.yen<300)return C.on('toast','配車には ¥300 かかる');const m=G.me;if(m.veh||c)return C.on('toast',c?'依頼のあいだは呼べない':'降りてから呼ぼう');const r=C.roadNear(m.x,m.z);if(hy(r.x-m.x,r.z-m.z)>60)return C.on('toast','道の近くで呼ぼう');S.yen-=300;if(G.mine&&!G.mine.gone)C.rm(G.mine);let x=r.x,z=r.z;const s=Math.sin(r.yaw),q=Math.cos(r.yaw);x+=s*7;z+=q*7;for(const o of[...G.veh])if(hy(o.x-x,o.z-z)<7)C.rm(o);G.mine=C.mk(k,x,z,r.yaw,S.col?.[k]?{c:S.col[k]}:{});C.on('snd','horn');C.on('toast',G.mine.K.n+' が届いた')}
function giver(){if(G.npc){const i=G.peds.indexOf(G.npc);if(i>=0)G.peds.splice(i,1);G.npc=null}const m=ST[S.m];if(!m)return;const p=PL[m.at],w=WHO[m.who];G.npc=C.ped(p.x+1.5,p.z-5.4,{npc:1,yaw:0,l:{skin:w.s,top:w.c,bot:'#2b3640',hair:w.h,s:1.05}})}
function init(){giver()}
const info=()=>{const s=stepOf();return c&&s?{t:c.m.t,s,txt:s.mv&&G.me.veh!==mv?'乗り物に戻ろう':s.txt,tl:c.tl,w:c.w,sus:c.sus,stab:c.frag?c.stab:null,k:c.k,n:s.k==='race'?c.pts.length:s.l?.length,place:c.place,riv:c.riv?.length,cnt:c.cnt,far:c.far,mv,tv}:null};
self.M={SH,shot,shNear,giver,ST,WHO,SHOP,RACE,D,start,quit,retry,fail,bump,drive,target,tick,here,income,call,init,info,dlgNext,taxi,post,air,sea,race};
}
