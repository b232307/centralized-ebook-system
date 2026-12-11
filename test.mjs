
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  mkdtempSync,
  rmSync
} from 'node:fs';

import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createApp } from './server.mjs';

import {
  getBookById
} from './src/books.ts';


// 書籍データ・Chunkサイズ・アクセス制御のテスト
test(
  'same pages, chunk sizes and access conditions',
  async () => {

    const dir = mkdtempSync(
      join(tmpdir(), 'ebook-')
    );

    const server = createApp(dir);

    await new Promise(r =>
      server.listen(
        0,
        '127.0.0.1',
        r
      )
    );

    const url =
      `http://127.0.0.1:${server.address().port}/api/`;


    try {

      // 5ページ版・100ページ版をテスト
      for (const bookId of [
        'kokoro',
        'kokoro-benchmark-100'
      ]) {

        // Chunkサイズ50・100を追加
        for (const size of [
          1,
          2,
          5,
          50,
          100
        ]) {


          const post = async (
            path,
            body = {}
          ) => {

            const r = await fetch(
              url + path,
              {
                method: 'POST',

                headers: {
                  'Content-Type':
                    'application/json'
                },

                body: JSON.stringify({
                  bookId,
                  size,
                  ...body
                })
              }
            );

            return [
              r.status,
              await r.json()
            ];
          };


          // Manifestの確認
          const [, m] = await post(
            'manifest'
          );

          assert.equal(
            m.totalChunks,
            Math.ceil(
              getBookById(bookId).totalPages /
              size
            )
          );


          // 読書セッション開始
          const [, s] = await post(
            'start'
          );

          const sessionId = s.id;


          // 全Chunkの取得・復号
          let pages = [];

          for (const c of m.chunks) {

            const [code, r] =
              await post('chunk', {
                sessionId,
                chunkIndex: c.chunkIndex
              });

            assert.equal(
              code,
              200
            );

            pages.push(
              ...r.chunk.pages
            );

            assert.ok(
              r.server.decryptMs >= 0
            );
          }


          // 元の書籍本文との一致確認
          assert.deepEqual(
            pages,
            getBookById(bookId).pages
          );


          // 無効なセッションによる復号拒否
          assert.equal(
            (
              await post('chunk', {
                sessionId: 'bad',
                chunkIndex: 0
              })
            )[0],
            403
          );


          // 一時停止
          await post('session', {
            sessionId,
            action: 'pause'
          });


          // 一時停止中の復号拒否
          assert.equal(
            (
              await post('chunk', {
                sessionId,
                chunkIndex: 0
              })
            )[0],
            403
          );


          // 閲覧再開
          await post('session', {
            sessionId,
            action: 'resume'
          });


          // 再開後の復号許可
          assert.equal(
            (
              await post('chunk', {
                sessionId,
                chunkIndex: 0
              })
            )[0],
            200
          );


          // 不正なFlowRateによる復号拒否
          for (const flowRate of [

            (
              BigInt(s.flowRate) + 1n
            ).toString(),

            (
              BigInt(s.flowRate) - 1n
            ).toString()

          ]) {

            await post('session', {
              sessionId,
              action: 'rate',
              flowRate
            });

            assert.equal(
              (
                await post('chunk', {
                  sessionId,
                  chunkIndex: 0
                })
              )[0],
              403
            );
          }


          // 正常なFlowRateに戻す
          await post('session', {
            sessionId,
            action: 'rate',
            flowRate: s.flowRate
          });


          // 正常なFlowRateによる復号許可
          assert.equal(
            (
              await post('chunk', {
                sessionId,
                chunkIndex: 0
              })
            )[0],
            200
          );


          // 閲覧終了
          await post('session', {
            sessionId,
            action: 'end'
          });


          // 閲覧終了後の復号拒否
          assert.equal(
            (
              await post('chunk', {
                sessionId,
                chunkIndex: 0
              })
            )[0],
            403
          );
        }
      }


    } finally {

      await new Promise(
        r => server.close(r)
      );

      rmSync(dir, {
        recursive: true,
        force: true
      });
    }
  }
);


// 100ページ版の書籍データのテスト
test(
  '100-page dataset repeats original text with consecutive page numbers',
  () => {

    const a = getBookById(
      'kokoro'
    );

    const b = getBookById(
      'kokoro-benchmark-100'
    );


    // ページ数の確認
    assert.equal(
      b.totalPages,
      100
    );

    assert.equal(
      b.pages.length,
      100
    );


    // 本文・ページ番号の確認
    for (let i = 0; i < 100; i++) {

      assert.deepEqual(
        b.pages[i],
        {
          ...a.pages[i % 5],
          pageNumber: i + 1
        }
      );
    }
  }
);
