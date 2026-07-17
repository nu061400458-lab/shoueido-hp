// microCMSからお知らせを取得する関数
async function fetchNewsData() {
  // ① あなたのサービスID（URLの https://○○○.microcms.io の ○○○ の部分）
  const serviceId = 'shoeidonews'; 
  
  // ② 先ほどコピーしたAPIキーをここに貼り付けます
  const apiKey = 'iVXKUauIh4I0CYog2opyF6E482SZdNagBV1d'; 

  try {
    const response = await fetch(`https://${serviceId}.microcms.io/api/v1/news`, {
      headers: {
        'X-MICROCMS-API-KEY': apiKey
      }
    });

    if (!response.ok) {
      throw new Error('データの取得に失敗しました');
    }

    const data = await response.json();
    
    // 取得したデータを、元のプログラムで使いやすい形に変換します
    return data.contents.map(item => {
      // 日付を "YYYY.MM.DD" の形式に整形
      const dateObj = new Date(item.date);
      const formattedDate = `${dateObj.getFullYear()}.${String(dateObj.getMonth() + 1).padStart(2, '0')}.${String(dateObj.getDate()).padStart(2, '0')}`;

      return {
        id: item.id,
        date: formattedDate,
        title: item.title,
        content: item.content
      };
    });

  } catch (error) {
    console.error('エラー:', error);
    return []; // エラー時は空のリストを返す
  }
}