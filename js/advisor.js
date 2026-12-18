(() => {
const advisorData = {
  "version": 1,
  "categories": [
    {
      "id": "training",
      "label": "研修・引き継ぎ",
      "items": [
        {
          "id": "T01",
          "label": "人が入れ替わるたびに、基本から教え直している",
          "first": "onboard",
          "second": "workflow"
        },
        {
          "id": "T02",
          "label": "新人に教えている間、受付や経営者自身の仕事が止まる",
          "first": "onboard",
          "second": "workflow"
        },
        {
          "id": "T03",
          "label": "教える人によって、手順や説明する内容が違う",
          "first": "onboard",
          "second": "workflow"
        },
        {
          "id": "T04",
          "label": "マニュアルはあるが、長くて必要な手順にたどり着けない",
          "first": "onboard",
          "second": "explain"
        },
        {
          "id": "T05",
          "label": "ベテランが休むと、誰も処理できない仕事がある",
          "first": "workflow",
          "second": "onboard"
        },
        {
          "id": "T06",
          "label": "新人は何を聞けばいいかもわからず、作業が止まる",
          "first": "onboard",
          "second": "workflow"
        }
      ]
    },
    {
      "id": "operations",
      "label": "受付・事務",
      "items": [
        {
          "id": "O01",
          "label": "料金や持ち物など、同じ質問の電話が毎日かかってくる",
          "first": "web",
          "second": "explain"
        },
        {
          "id": "O02",
          "label": "予約内容を、台帳やシステムにもう一度打ち込んでいる",
          "first": "workflow",
          "second": "web"
        },
        {
          "id": "O03",
          "label": "電話・LINE・Webで受けた予約を、別々に確認している",
          "first": "workflow",
          "second": "web"
        },
        {
          "id": "O04",
          "label": "申請や確認が、口頭やチャットに埋もれる",
          "first": "workflow",
          "second": "onboard"
        },
        {
          "id": "O05",
          "label": "担当が変わると、どこまで対応したか追えなくなる",
          "first": "workflow",
          "second": "onboard"
        },
        {
          "id": "O06",
          "label": "月末になると、集計と転記で本来の仕事が後回しになる",
          "first": "workflow",
          "second": "research"
        }
      ]
    },
    {
      "id": "video",
      "label": "院内・社内動画／SNS",
      "items": [
        {
          "id": "V01",
          "label": "待合室や社内で流す短い動画がほしいが、見積もりが高く発注しづらい",
          "first": "explain",
          "second": "research"
        },
        {
          "id": "V02",
          "label": "同じ説明を毎日している。動画にしたいが、何から撮ればいいかわからない",
          "first": "explain",
          "second": "onboard"
        },
        {
          "id": "V03",
          "label": "院内の案内や社内ルールが変わるたびに、動画を作り直すのは負担",
          "first": "explain",
          "second": "workflow"
        },
        {
          "id": "V04",
          "label": "Instagramの大事さはわかる。撮影まではできても編集する時間がない",
          "first": "social",
          "second": "explain"
        },
        {
          "id": "V05",
          "label": "施術やサービスの違いを伝えたいが、写真と文字だけでは伝わりにくい",
          "first": "explain",
          "second": "web"
        },
        {
          "id": "V06",
          "label": "動画を出しても、見た人が次に何をすればいいか伝わっていない",
          "first": "social",
          "second": "web"
        }
      ]
    },
    {
      "id": "web",
      "label": "Web・予約・集客",
      "items": [
        {
          "id": "W01",
          "label": "サイトは見られているのに、予約や問い合わせに結びつかない",
          "first": "web",
          "second": "research"
        },
        {
          "id": "W02",
          "label": "初めての人に、料金や対象、当日の流れが伝わっていない",
          "first": "web",
          "second": "explain"
        },
        {
          "id": "W03",
          "label": "一番知ってほしいサービスが、他の情報に埋もれている",
          "first": "web",
          "second": "research"
        },
        {
          "id": "W04",
          "label": "スマホだと、予約する場所や空き状況がわかりにくい",
          "first": "web",
          "second": "workflow"
        },
        {
          "id": "W05",
          "label": "競合との違いを説明しようとすると、どこも同じような文章になる",
          "first": "research",
          "second": "web"
        },
        {
          "id": "W06",
          "label": "サイト、動画、SNSのどれからお金をかけるべきかわからない",
          "first": "research",
          "second": "web"
        }
      ]
    }
  ],
  "tieOrder": [
    "web",
    "workflow",
    "onboard",
    "explain",
    "social",
    "research"
  ],
  "pairRules": [
    {
      "priority": 10,
      "allOf": [
        "W02",
        "W04"
      ],
      "plan": "web"
    },
    {
      "priority": 20,
      "allOf": [
        "T01",
        "T02"
      ],
      "plan": "onboard"
    },
    {
      "priority": 30,
      "allOf": [
        "O01",
        "V01"
      ],
      "plan": "explain"
    },
    {
      "priority": 40,
      "allOf": [
        "V04",
        "V06"
      ],
      "plan": "social"
    },
    {
      "priority": 50,
      "allOf": [
        "O02",
        "O03"
      ],
      "plan": "workflow"
    }
  ],
  "plans": {
    "onboard": {
      "title": "新人が一人で進める手順をつくる",
      "first": "入って最初に必ず教える作業を絞り、短い動画とチェックリストにまとめます。",
      "later": "新人が繰り返し止まる箇所がわかってから、手順ガイドのWeb化や記録機能を考えます。",
      "measure": "教える側が毎週使う時間／新人が基本業務を一人で進めるまでの日数"
    },
    "workflow": {
      "title": "止まる・転記する作業を一つ減らす",
      "first": "いちばん頻度が高い作業を選び、誰がどこで何を記録し、誰に渡すのかを整理します。",
      "later": "受付フォームや確認画面の小さな試作で効果を見てから、全体をつなぎます。",
      "measure": "1件あたりの入力・確認時間／転記や手戻りの回数"
    },
    "explain": {
      "title": "よくある説明を、短い案内動画にする",
      "first": "繰り返し聞かれる内容を一つ選び、既存の写真や図解を使って短い案内にします。待合室では字幕だけでも伝わるようにします。",
      "later": "不足する画がわかってから追加撮影を検討します。受付前にも見られる場所に置くかを考えます。",
      "measure": "対象の問い合わせ件数／受付やスタッフの説明時間"
    },
    "social": {
      "title": "編集を続けられる短尺動画の型をつくる",
      "first": "手元の素材を使い、よくある質問に答える短尺動画を一本。投稿から予約・問い合わせまでの案内も整えます。",
      "later": "効果と制作負担を見ながら、編集テンプレートや複数本の運用へ広げます。",
      "measure": "1本の編集時間／投稿からプロフィール・予約ページへの移動"
    },
    "web": {
      "title": "初めての人が予約前に迷うことを減らす",
      "first": "料金・対象・当日の流れを確認し、スマホで予約ボタンまで進みやすい順に整理します。",
      "later": "先に変えた部分を試し、足りない案内があれば短い映像や予約フォームの改善を考えます。",
      "measure": "予約ページへの遷移／予約・問い合わせの完了数／同じ質問の件数"
    },
    "research": {
      "title": "何を先に変えるか、根拠を揃える",
      "first": "相談や予約が止まる一箇所を見つけます。競合、利用者の検索や問い合わせ、現場の負担を照らし合わせ、改善候補を比べます。",
      "later": "最も影響が大きい一箇所から試します。全面改修や新しい動画は目的が見えてからです。",
      "measure": "問い合わせ・予約の完了数、説明時間など、着手前に選んだ一つの指標"
    }
  }
}
;
const advisorRoot = document.querySelector('#advisor');
const $ = selector => advisorRoot.querySelector(selector) ?? document.querySelector(selector);
const items = advisorData.categories.flatMap(group => group.items);
function recommend(ids) {
  const chosen = items.filter(item => ids.includes(item.id));
  if (!chosen.length) return null;
  const pair = [...advisorData.pairRules].sort((a,b)=>a.priority-b.priority)
    .find(rule=>rule.allOf.every(id=>chosen.some(item=>item.id===id)));
  if (pair) return pair.plan;
  const score = Object.fromEntries(advisorData.tieOrder.map(key=>[key,0]));
  for (const item of chosen) {score[item.first]+=2;score[item.second]++;}
  return advisorData.tieOrder.reduce((best,key)=>score[key]>score[best]?key:best);
}
const selected = () => [...document.querySelectorAll('#groups input:checked')].map(box=>box.value);
const track = (name,detail={}) => document.dispatchEvent(new CustomEvent(name,{detail}));
function removeAttachment(){}
function updateCounts(){
  for(const category of advisorData.categories){
    const count=category.items.filter(item=>selected().includes(item.id)).length;
    $('#btn-'+category.id).textContent=category.label+'　'+count+'件 '+($('#issue-'+category.id).hidden?'＋':'−');
  }
  $('#total').textContent='選択中　'+selected().length+'件';
}
for(const category of advisorData.categories){
  const button=document.createElement('button'), panel=document.createElement('div');
  button.id='btn-'+category.id; button.type='button'; button.className='group';panel.id='issue-'+category.id; panel.hidden=true;
  button.setAttribute('aria-controls','issue-'+category.id);button.setAttribute('aria-expanded','false');
  button.onclick=()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',!panel.hidden);updateCounts();};
  for(const item of category.items){
    const label=document.createElement('label'),box=document.createElement('input');
    box.type='checkbox';box.value=item.id;box.autocomplete='off';
    label.append(box,item.label);panel.append(label);
  }
  $('#groups').append(button,panel);
}
let started=false;
$('#groups').onchange=()=>{
  if(!started){track('advisor_start');started=true;}
  if(!$('#result').hidden)$('#notice').textContent='選択内容が変わりました。改善策を表示し直してください。';
  else if(selected().length && $('#notice').textContent.startsWith('当てはまる'))$('#notice').textContent='';
  $('#result').hidden=true;updateCounts();
};
$('#advisor-go').onclick=()=>{
  const key=recommend(selected());
  if(!key){$('#notice').textContent='当てはまる項目を一つ以上選んでください';$('.group').focus();return;}
  const plan=advisorData.plans[key];
  $('#notice').textContent='';$('#plan').textContent=plan.title;$('#adv-steps').replaceChildren();
  for(const [label,field] of [['まずやること','first'],['後から考えること','later'],['改善を確かめる数字','measure']]){
    const h=document.createElement('h4'),p=document.createElement('p');h.textContent=label;p.textContent=plan[field];$('#adv-steps').append(h,p);
  }
  const related=document.createElement('div');
  related.id='related';
  const map={onboard:['研修・マニュアル','totonoeru'],workflow:['受付・事務の仕組み','herasu'],explain:['映像','tsutaeru'],video:['映像','tsutaeru'],web:['Webサイト・予約','atsumeru'],research:['進め方','steps']};
  const keys=[key,...items.filter(i=>selected().includes(i.id)).map(i=>i.first)];
  const urls=new Set();
  for(const k of keys){
    if(!map[k]||urls.has(map[k][1]))continue;
    const link=document.createElement('a');
    link.textContent=map[k][0]; link.href='#'+map[k][1]; related.append(link); urls.add(map[k][1]);
  }
  if(urls.size) $('#adv-steps').append(related);
  $('#result').hidden=false;$('#plan').focus();track('advisor_result_view',{count:selected().length});
};
$('#attach').onclick=()=>{const ids=selected(),box=document.querySelector('#form textarea[name=body]');const note='【悩みチェック】\n'+[...items.filter(i=>ids.includes(i.id)).map(i=>'・'+i.label),'→ '+advisorData.plans[recommend(ids)].title].join('\n');box.value=box.value.replace(/【悩みチェック】[\s\S]*$/,'').trimEnd();box.value=(box.value?box.value+'\n\n':'')+note;document.querySelector('#contact').scrollIntoView({behavior:'smooth'});box.focus({preventScroll:true});track('advisor_to_contact');};
$('#back').onclick=()=>$('.group').focus();
function reset(){document.querySelectorAll('#groups input').forEach(box=>box.checked=false);$('#result').hidden=true;$('#notice').textContent='';removeAttachment();updateCounts();}
$('#reset').onclick=reset;window.addEventListener('pageshow',reset);reset();$('#chooser').hidden=false;

})();
