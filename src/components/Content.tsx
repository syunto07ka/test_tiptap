import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { useEffect } from "react";
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import FileHandler from '@tiptap/extension-file-handler';
import Placeholder from '@tiptap/extension-placeholder';

interface ContentProps {
  jsonContent: any;
}

export const Content = ({ jsonContent }: ContentProps) => {
    const editorForRead = useEditor({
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
            //   setUploadedFiles(prev => [...prev, { name: file.name, url, type: file.type }]);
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
        editable: false,
        content: jsonContent,
      });

      useEffect(() => {
    if (editorForRead && jsonContent) {
      editorForRead.commands.setContent(jsonContent)
    }
  }, [editorForRead, jsonContent])

  return <div>
          <EditorContent
            style={{ backgroundColor: 'gray', padding: '1.6rem', border: '1px solid #D1D5DB', borderRadius: '0.375rem', minHeight: '300px' }}
            editor={editorForRead}
            readOnly={true}
            className="prose prose-sm max-w-none p-4 min-h-[300px] focus:outline-none"
          />
          <div style={{
            maxWidth: '50vw',
          }}>
            json: {JSON.stringify(jsonContent)}
          </div>
        </div>;
};