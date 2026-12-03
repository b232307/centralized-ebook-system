import type {
  Book,
  BookPage,
} from "@/lib/books";

export type BookChunk = {
  chunkIndex: number;
  startPage: number;
  endPage: number;
  pages: BookPage[];
};

export type BookChunkManifestEntry = {
  chunkIndex: number;
  startPage: number;
  endPage: number;

  /*
   * IPFSへアップロードしたあとに
   * CIDを設定する。
   *
   * 現段階ではnull。
   */
  cid: string | null;
};

export type BookManifest = {
  version: 1;
  bookId: string;
  title: string;
  author: string;
  pricePerHour: string;

  totalPages: number;
  totalChunks: number;
  pagesPerChunk: number;

  chunks:
    BookChunkManifestEntry[];
};

/*
 * 初期実装では
 * 2ページを1チャンクとする。
 *
 * 後の実験では、
 *
 * 1ページ
 * 2ページ
 * 5ページ
 *
 * などへ変更して、
 * RQ2の評価に利用できる。
 */
export const DEFAULT_PAGES_PER_CHUNK =
  5;

export function createBookChunks(
  book: Book,
  pagesPerChunk =
    DEFAULT_PAGES_PER_CHUNK
): BookChunk[] {
  if (
    !Number.isInteger(
      pagesPerChunk
    ) ||
    pagesPerChunk <= 0
  ) {
    throw new Error(
      "pagesPerChunk は1以上の整数である必要があります。"
    );
  }

  const chunks:
    BookChunk[] = [];

  for (
    let index = 0;
    index <
    book.pages.length;
    index +=
    pagesPerChunk
  ) {
    const pages =
      book.pages.slice(
        index,
        index +
          pagesPerChunk
      );

    if (
      pages.length === 0
    ) {
      continue;
    }

    chunks.push({
      chunkIndex:
        chunks.length,

      startPage:
        pages[0].pageNumber,

      endPage:
        pages[
          pages.length - 1
        ].pageNumber,

      pages,
    });
  }

  return chunks;
}

export function createBookManifest(
  book: Book,
  pagesPerChunk =
    DEFAULT_PAGES_PER_CHUNK
): BookManifest {
  const chunks =
    createBookChunks(
      book,
      pagesPerChunk
    );

  return {
    version: 1,

    bookId:
      book.id,

    title:
      book.title,

    author:
      book.author,

    pricePerHour:
      book.pricePerHour,

    totalPages:
      book.totalPages,

    totalChunks:
      chunks.length,

    pagesPerChunk,

    chunks:
      chunks.map(
        (chunk) => ({
          chunkIndex:
            chunk.chunkIndex,

          startPage:
            chunk.startPage,

          endPage:
            chunk.endPage,

          cid: null,
        })
      ),
  };
}

export function getChunkForPage(
  book: Book,
  pageNumber: number,
  pagesPerChunk =
    DEFAULT_PAGES_PER_CHUNK
): BookChunk | null {
  const chunks =
    createBookChunks(
      book,
      pagesPerChunk
    );

  return (
    chunks.find(
      (chunk) =>
        pageNumber >=
          chunk.startPage &&
        pageNumber <=
          chunk.endPage
    ) ??
    null
  );
}