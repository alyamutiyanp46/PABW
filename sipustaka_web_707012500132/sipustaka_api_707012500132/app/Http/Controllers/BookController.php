<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBookRequest;
use App\Http\Requests\UpdateBookRequest;
use App\Models\Book;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class BookController extends Controller
{
    public function index()
    {
        return response()->json(Book::all());
    }

    public function store(StoreBookRequest $request)
    {
        $data = $request->safe()->only([
            'judul',
            'penulis',
            'penerbit',
            'tahun_terbit',
            'stok'
        ]);

        if ($request->hasFile('cover')) {
            $data['cover'] = $this->storeCover($request->file('cover'));
        }

        $book = Book::create($data);

        return response()->json($book, 201);
    }

    public function show($id)
    {
        return response()->json($this->findBook($id));
    }

    public function update(UpdateBookRequest $request, $id)
    {
        $book = $this->findBook($id);

        $data = $request->safe()->only([
            'judul',
            'penulis',
            'penerbit',
            'tahun_terbit',
            'stok'
        ]);

        if ($request->hasFile('cover')) {
            $this->deleteCover($book);

            $data['cover'] = $this->storeCover(
                $request->file('cover')
            );
        }

        $book->update($data);

        return response()->json($book);
    }

    public function destroy($id)
    {
        $book = $this->findBook($id);

        $this->deleteCover($book);

        $book->delete();

        return response()->json([
            'message' => 'Data buku berhasil dihapus'
        ]);
    }

    public function cover($id)
    {
        $book = $this->findBook($id);

        if (
            !$book->cover ||
            !Storage::disk('local')->exists($book->cover)
        ) {
            abort(404, 'Cover buku tidak ditemukan');
        }

        return Storage::disk('local')->response(
            $book->cover,
            null,
            [],
            'inline'
        );
    }

    private function storeCover(UploadedFile $file): string
    {
        return $file->store('covers', 'local');
    }

    private function deleteCover(Book $book): void
    {
        if ($book->cover) {
            Storage::disk('local')->delete($book->cover);
        }
    }

    private function findBook($id)
    {
        $book = Book::find($id);

        if (!$book) {
            abort(404, 'Data buku tidak ditemukan');
        }

        return $book;
    }
}