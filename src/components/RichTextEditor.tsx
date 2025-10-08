'use client';
import './RichTextEditor.css';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect, useState, useRef } from 'react';
import { Content } from './Content';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import FileHandler from '@tiptap/extension-file-handler';

const RichTextEditor = () => {
  const [output, setOutput] = useState({ html: '', json: {}, text: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ name: string, url: string, type: string }>>([]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Image.configure({
        allowBase64: true,
        HTMLAttributes: {
          class: 'editor-image',
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'editor-link',
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
      FileHandler.configure({
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'application/pdf', 'text/plain'],
        onDrop: (currentEditor, files, pos) => {
          console.log('ファイルドロップ検出:', files);
          files.forEach(file => {
            const fileReader = new FileReader();

            if (file.type.startsWith('image/')) {
              fileReader.readAsDataURL(file);
              fileReader.onload = () => {
                currentEditor.chain().insertContentAt(pos, {
                  type: 'image',
                  attrs: {
                    src: fileReader.result,
                  },
                }).focus().run();
                console.log('画像ファイルを挿入しました:', file.name, file.type);
              };
            } else {
              console.log('画像以外のファイル:', file.name, file.type);
              const url = URL.createObjectURL(file);
              setUploadedFiles(prev => [...prev, { name: file.name, url, type: file.type }]);
              currentEditor.chain().insertContent(`📎 ${file.name}`).focus().run();
            }
          });
        },
        onPaste: (currentEditor, files) => {
          console.log('ファイルペースト検出:', files);
          files.forEach(file => {
            const fileReader = new FileReader();

            if (file.type.startsWith('image/')) {
              fileReader.readAsDataURL(file);
              fileReader.onload = () => {
                currentEditor.chain().insertContent({
                  type: 'image',
                  attrs: {
                    src: fileReader.result,
                  },
                }).focus().run();
                console.log('画像ファイルをペーストしました:', file.name, file.type);
              };
            }
          });
        },
      }),
      Placeholder.configure({
        placeholder: 'ここに入力してください...',
      }),
    ],
    content: '<p>リッチテキストエディタのサンプル</p>',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const json = editor.getJSON();
      const text = editor.getText();

      setOutput({ html, json, text });

      console.log('=== エディタコンテンツ更新 ===');
      console.log('HTML出力:', html);
      console.log('JSON出力:', json);
      console.log('テキスト出力:', text);
      console.log('========================');
    },
    onCreate: ({ editor }) => {
      console.log('エディタが作成されました');
      console.log('初期コンテンツ:', editor.getHTML());
    },
    onSelectionUpdate: ({ editor }) => {
      const { from, to } = editor.state.selection;
      console.log(`選択範囲: ${from} - ${to}`);
    },
  });

  useEffect(() => {
    if (!editor) return;

    const handleFocus = () => {
      console.log('エディタがフォーカスされました');
    };

    const handleBlur = () => {
      console.log('エディタがフォーカスを失いました');
    };

    editor.on('focus', handleFocus);
    editor.on('blur', handleBlur);

    return () => {
      editor.off('focus', handleFocus);
      editor.off('blur', handleBlur);
    };
  }, [editor]);

  if (!editor) {
    return null;
  }

  const handleBold = () => {
    editor.chain().focus().toggleBold().run();
    console.log('太字切り替え:', editor.isActive('bold'));
  };

  const handleItalic = () => {
    editor.chain().focus().toggleItalic().run();
    console.log('斜体切り替え:', editor.isActive('italic'));
  };

  const handleStrike = () => {
    editor.chain().focus().toggleStrike().run();
    console.log('取り消し線切り替え:', editor.isActive('strike'));
  };

  const handleCode = () => {
    editor.chain().focus().toggleCode().run();
    console.log('コード切り替え:', editor.isActive('code'));
  };

  const handleH1 = () => {
    editor.chain().focus().toggleHeading({ level: 1 }).run();
    console.log('見出し1切り替え:', editor.isActive('heading', { level: 1 }));
  };

  const handleH2 = () => {
    editor.chain().focus().toggleHeading({ level: 2 }).run();
    console.log('見出し2切り替え:', editor.isActive('heading', { level: 2 }));
  };

  const handleBulletList = () => {
    editor.chain().focus().toggleBulletList().run();
    console.log('箇条書き切り替え:', editor.isActive('bulletList'));
  };

  const handleOrderedList = () => {
    editor.chain().focus().toggleOrderedList().run();
    console.log('番号付きリスト切り替え:', editor.isActive('orderedList'));
  };

  const handleUndo = () => {
    editor.chain().focus().undo().run();
    console.log('元に戻す実行');
  };

  const handleRedo = () => {
    editor.chain().focus().redo().run();
    console.log('やり直し実行');
  };

  const handleClear = () => {
    editor.chain().focus().clearContent().run();
    console.log('コンテンツをクリアしました');
  };

  const handleGetContent = () => {
    console.log('=== 現在のコンテンツ ===');
    console.log('HTML:', editor.getHTML());
    console.log('JSON:', editor.getJSON());
    console.log('Text:', editor.getText());

    setOutput({ html: editor.getHTML(), json: editor.getJSON(), text: editor.getText() });
    console.log('====================');
  };

  const handleSetImage = () => {
    const imageUrl = window.prompt('画像のURLを入力してください');
    if (imageUrl) {
      editor.chain().focus().setImage({ src: imageUrl }).run();
      console.log('画像を挿入しました:', imageUrl);
    }
  }

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      console.log('ファイルアップロード開始:', file.name, file.type, `${(file.size / 1024).toFixed(2)}KB`);

      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          editor?.chain().focus().setImage({ src: base64 }).run();
          console.log('画像をBase64形式で挿入しました:', file.name);
        };
        reader.readAsDataURL(file);
      } else {
        const url = URL.createObjectURL(file);
        setUploadedFiles(prev => [...prev, { name: file.name, url, type: file.type }]);
        editor?.chain().focus().insertContent(`📎 ${file.name}`).run();
        console.log('ファイルをリンクとして追加しました:', file.name);
      }
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSetLink = () => {
    const url = window.prompt('URLを入力してください');
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
      console.log('リンクを設定しました:', url);
    }
  };

  const handleUnsetLink = () => {
    editor.chain().focus().unsetLink().run();
    console.log('リンクを解除しました');
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4"
     style={{ display: 'flex', gap: '1.6rem' }}
    >
      <div className='w-full'>
      <div className="border border-gray-300 rounded-lg overflow-hidden" style={{ width: '50vw' }}>
        <div className="bg-gray-50 border-b border-gray-300 p-2 flex flex-wrap gap-2">
          <button
            onClick={handleBold}
            className={`px-3 py-1 rounded hover:bg-gray-200 font-bold ${
              editor.isActive('bold') ? 'bg-gray-300' : 'bg-white'
            }`}
          >
            B
          </button>
          <button
            onClick={handleItalic}
            className={`px-3 py-1 rounded hover:bg-gray-200 italic ${
              editor.isActive('italic') ? 'bg-gray-300' : 'bg-white'
            }`}
          >
            I
          </button>
          <button
            onClick={handleStrike}
            className={`px-3 py-1 rounded hover:bg-gray-200 line-through ${
              editor.isActive('strike') ? 'bg-gray-300' : 'bg-white'
            }`}
          >
            S
          </button>
          <button
            onClick={handleCode}
            className={`px-3 py-1 rounded hover:bg-gray-200 font-mono text-sm ${
              editor.isActive('code') ? 'bg-gray-300' : 'bg-white'
            }`}
          >
            {'</>'}
          </button>

          <div className="w-px bg-gray-300" />

          <button
            onClick={handleH1}
            className={`px-3 py-1 rounded hover:bg-gray-200 ${
              editor.isActive('heading', { level: 1 }) ? 'bg-gray-300' : 'bg-white'
            }`}
          >
            H1
          </button>
          <button
            onClick={handleH2}
            className={`px-3 py-1 rounded hover:bg-gray-200 ${
              editor.isActive('heading', { level: 2 }) ? 'bg-gray-300' : 'bg-white'
            }`}
          >
            H2
          </button>

          <div className="w-px bg-gray-300" />

          <button
            onClick={handleBulletList}
            className={`px-3 py-1 rounded hover:bg-gray-200 ${
              editor.isActive('bulletList') ? 'bg-gray-300' : 'bg-white'
            }`}
          >
            • リスト
          </button>
          <button
            onClick={handleOrderedList}
            className={`px-3 py-1 rounded hover:bg-gray-200 ${
              editor.isActive('orderedList') ? 'bg-gray-300' : 'bg-white'
            }`}
          >
            1. リスト
          </button>

          <div className="w-px bg-gray-300" />

          <button
            onClick={handleUndo}
            className="px-3 py-1 bg-white rounded hover:bg-gray-200"
            disabled={!editor.can().undo()}
          >
            ↶
          </button>
          <button
            onClick={handleRedo}
            className="px-3 py-1 bg-white rounded hover:bg-gray-200"
            disabled={!editor.can().redo()}
          >
            ↷
          </button>

          <div className="w-px bg-gray-300" />

          <button
            onClick={handleClear}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
          >
            クリア
          </button>
          <button
            onClick={handleGetContent}
            className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            コンテンツ取得
          </button>
          <button
            onClick={handleSetImage}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
          >
            画像URL
          </button>
          <button
            onClick={handleFileUpload}
            className="px-3 py-1 bg-purple-500 text-white rounded hover:bg-purple-600"
          >
            📁 ファイル
          </button>
          <button
            onClick={handleSetLink}
            className={`px-3 py-1 rounded hover:bg-gray-200 ${
              editor.isActive('link') ? 'bg-gray-300' : 'bg-white'
            }`}
          >
            🔗 リンク
          </button>
          {editor.isActive('link') && (
            <button
              onClick={handleUnsetLink}
              className="px-3 py-1 bg-orange-500 text-white rounded hover:bg-orange-600"
            >
              リンク解除
            </button>
          )}
        </div>

        <EditorContent
          style={{ backgroundColor: 'white', color: 'black', padding: '1.6rem' }}
          editor={editor}
          className="prose prose-sm max-w-none p-4 min-h-[300px] focus:outline-none"
        />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.pdf,.txt,.doc,.docx"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <div className="mt-4 p-4 bg-gray-100 rounded-lg">
        <p className="text-sm text-gray-600">
          ※ コンソールを開いて、エディタの操作ログを確認してください。
        </p>
        <p className="text-sm text-gray-600 mt-2">
          💡 画像やファイルをドラッグ&ドロップでも挿入できます
        </p>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="mt-4 p-4 bg-white border rounded-lg">
          <h3 className="text-sm font-semibold mb-2">アップロードされたファイル:</h3>
          <ul className="text-sm space-y-1">
            {uploadedFiles.map((file, index) => (
              <li key={index}>
                <a
                  href={file.url}
                  download={file.name}
                  className="text-blue-500 hover:underline"
                  onClick={() => console.log('ファイルダウンロード:', file.name)}
                >
                  📎 {file.name} ({file.type})
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      </div>
      <div style={{ flex: 1 }}>
        プレビュー
        {/* <div
          className="prose prose-sm max-w-none p-4 min-h-[300px] focus:outline-none border border-gray-300 rounded-lg mt-2"
          dangerouslySetInnerHTML={{ __html: editor.getHTML() }}
        /> */}
        <Content jsonContent={editor.getJSON()} />
      </div>
    </div>
  );
};

export default RichTextEditor;