/* 相場の目安(万円・税抜き)。出どころは ../調査/悩み診断_相場の出どころ.md。寺田さんの確認前の仮の数字。ここだけ差し替えれば結果画面に反映される */
window.SHINDAN_PRICES = {
  hp:          { name: 'ホームページ制作', min: 30, max: 80 },
  improve:     { name: 'ページの改善・追加', min: 3, max: 20 },
  booking:     { name: '予約・問い合わせの仕組み', min: 3, max: 15 },
  video:       { name: '案内動画', min: 10, max: 50 },
  sns:         { name: 'SNS動画1本', min: 3, max: 15 },
  manual:      { name: 'マニュアル作成・Web化', min: 10, max: 50 },
  training:    { name: '研修資料', min: 5, max: 30 },
  excel:       { name: 'Excel・スプレッドシートの仕組みづくり', min: 3, max: 30 },
  small_system:{ name: '小さな業務システム', min: 50, max: 300 },
  monthly:     { name: '保守・改善の月額', min: 0.5, max: 5 }
};
