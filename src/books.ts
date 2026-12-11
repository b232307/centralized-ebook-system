export type BookPage = {
  pageNumber: number;
  title: string;
  content: string;
};

export type Book = {
  id: string;
  title: string;
  author: string;
  description: string;
  pricePerHour: string;
  totalPages: number;
  pages: BookPage[];
};

export const books: Book[] = [
  {
    id: "kokoro",
    title: "こころ",
    author: "夏目漱石",
    description:
      "「先生」と「私」の関係を通して、人間の孤独や罪悪感を描いた夏目漱石の代表作です。",
    pricePerHour: "0.00001",
    totalPages: 5,
    pages: [
      {
        pageNumber: 1,
        title: "上 先生と私",
        content:
          "これは「こころ」の閲覧デモ用ページです。今後、実際の電子書籍本文データへ差し替える予定です。",
      },
      {
        pageNumber: 2,
        title: "先生との出会い",
        content:
          "利用者はページを読み進めながら、閲覧時間に応じて料金を支払う仕組みを想定しています。",
      },
      {
        pageNumber: 3,
        title: "人間関係",
        content:
          "このページは電子書籍リーダーのページ送り機能を確認するためのサンプルです。",
      },
      {
        pageNumber: 4,
        title: "先生の過去",
        content:
          "今後は実際の作品本文を読み込んで、より本格的な閲覧画面に変更します。",
      },
      {
        pageNumber: 5,
        title: "閲覧デモ終了",
        content:
          "最後のページです。閲覧終了時にはSuperfluidのストリームを停止する予定です。",
      },
    ],
  },
  {
    id: "wagahai-wa-neko-de-aru",
    title: "吾輩は猫である",
    author: "夏目漱石",
    description:
      "猫の視点から人間社会を風刺的に描いた、夏目漱石の有名な長編小説です。",
    pricePerHour: "0.00002",
    totalPages: 5,
    pages: [
      {
        pageNumber: 1,
        title: "第一章",
        content:
          "「吾輩は猫である」の電子書籍閲覧デモです。",
      },
      {
        pageNumber: 2,
        title: "猫から見た人間",
        content:
          "作品ごとに異なる時間料金を設定できる構成にしています。",
      },
      {
        pageNumber: 3,
        title: "主人と猫",
        content:
          "閲覧中のみ課金する仕組みを今後Superfluidと接続します。",
      },
      {
        pageNumber: 4,
        title: "日常",
        content:
          "本サービスでは、書籍ごとに料金を自由に設定できることを想定しています。",
      },
      {
        pageNumber: 5,
        title: "閲覧デモ終了",
        content:
          "実際の作品本文への置き換えは後のステップで行います。",
      },
    ],
  },
  {
    id: "rashomon",
    title: "羅生門",
    author: "芥川龍之介",
    description:
      "荒廃した京都を舞台に、人間の生存と倫理を描いた芥川龍之介の代表的な短編小説です。",
    pricePerHour: "0.00003",
    totalPages: 5,
    pages: [
      {
        pageNumber: 1,
        title: "羅生門",
        content:
          "「羅生門」の電子書籍閲覧デモ用ページです。",
      },
      {
        pageNumber: 2,
        title: "下人",
        content:
          "短編作品でも閲覧時間に応じた課金ができるサービスを想定しています。",
      },
      {
        pageNumber: 3,
        title: "楼上",
        content:
          "現在は簡易本文ですが、後から実際の文章データへ差し替えられます。",
      },
      {
        pageNumber: 4,
        title: "決断",
        content:
          "ページを移動しても同じストリームを継続する仕組みにします。",
      },
      {
        pageNumber: 5,
        title: "閲覧デモ終了",
        content:
          "閲覧終了ボタンを押した際に支払いを終了する予定です。",
      },
    ],
  },
  {
    id: "ginga-tetsudo-no-yoru",
    title: "銀河鉄道の夜",
    author: "宮沢賢治",
    description:
      "少年ジョバンニが銀河鉄道に乗り、不思議な旅をする宮沢賢治の代表作です。",
    pricePerHour: "0.00004",
    totalPages: 5,
    pages: [
      {
        pageNumber: 1,
        title: "午后の授業",
        content:
          "「銀河鉄道の夜」の電子書籍閲覧デモです。",
      },
      {
        pageNumber: 2,
        title: "ジョバンニ",
        content:
          "閲覧時間を計測し、時間課金する仕組みを組み込んでいきます。",
      },
      {
        pageNumber: 3,
        title: "銀河ステーション",
        content:
          "電子書籍リーダーとしてページ送りができることを確認してください。",
      },
      {
        pageNumber: 4,
        title: "銀河の旅",
        content:
          "将来的には背景や文字サイズなども変更できるように拡張できます。",
      },
      {
        pageNumber: 5,
        title: "閲覧デモ終了",
        content:
          "今後、閲覧状態とSuperfluidの支払い状態を連動させます。",
      },
    ],
  },
  {
    id: "hashire-merosu",
    title: "走れメロス",
    author: "太宰治",
    description:
      "友情と信頼をテーマにした、太宰治の代表的な短編小説です。",
    pricePerHour: "0.00005",
    totalPages: 5,
    pages: [
      {
        pageNumber: 1,
        title: "走れメロス",
        content:
          "「走れメロス」の電子書籍閲覧デモです。",
      },
      {
        pageNumber: 2,
        title: "王との約束",
        content:
          "時間課金型の電子書籍レンタルサービスを想定した画面です。",
      },
      {
        pageNumber: 3,
        title: "友との信頼",
        content:
          "作品を読み続けている間だけ料金が発生する仕組みを目指します。",
      },
      {
        pageNumber: 4,
        title: "帰路",
        content:
          "ページ切り替えでは支払いを止めず、閲覧終了で停止する設計です。",
      },
      {
        pageNumber: 5,
        title: "閲覧デモ終了",
        content:
          "次の段階でMetaMaskとSuperfluidをこの画面に接続します。",
      },
    ],
  },
  {
    id: "ningen-shikkaku",
    title: "人間失格",
    author: "太宰治",
    description:
      "主人公・大庭葉蔵の手記を通じて、人間社会への違和感や孤独を描いた太宰治の代表作です。",
    pricePerHour: "0.00006",
    totalPages: 5,
    pages: [
      {
        pageNumber: 1,
        title: "第一の手記",
        content:
          "「人間失格」の電子書籍閲覧デモです。",
      },
      {
        pageNumber: 2,
        title: "幼少期",
        content:
          "書籍によって異なる時間料金を設定できることを確認できます。",
      },
      {
        pageNumber: 3,
        title: "青年期",
        content:
          "今後は利用履歴も保存し、どの作品をどれだけ読んだか記録します。",
      },
      {
        pageNumber: 4,
        title: "手記",
        content:
          "閲覧中の経過時間と推定支払額も表示する予定です。",
      },
      {
        pageNumber: 5,
        title: "閲覧デモ終了",
        content:
          "以上で電子書籍リーダーの簡易動作確認は完了です。",
      },
    ],
  },
];

// 性能評価用：既存の5ページと同じ本文・見出しを20回繰り返す。
// 既存の書籍IDは変更せず、保存済みManifestとの衝突を回避する。
const benchmarkSource = books.find((book) => book.id === "kokoro")!;
const benchmarkPageCount = 100;
books.push({
  ...benchmarkSource,
  id: "kokoro-benchmark-100",
  title: "こころ（性能評価用100ページ）",
  description: "既存の閲覧デモ用5ページを20回繰り返した性能評価用データ。原作全文ではありません。",
  totalPages: benchmarkPageCount,
  pages: Array.from({ length: benchmarkPageCount }, (_, index) => ({
    ...benchmarkSource.pages[index % benchmarkSource.pages.length],
    pageNumber: index + 1,
  })),
});

export function getBookById(id: string): Book | undefined {
  return books.find((book) => book.id === id);
}