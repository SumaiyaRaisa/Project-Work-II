package main

import (
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"time"
)

// POST /books/{id}/cover  (owner only) — form field name: "cover"
func uploadCoverHandler(w http.ResponseWriter, r *http.Request) {
	userID, err := getLoggedInUserID(r)
	if err != nil {
		sendError(w, http.StatusUnauthorized, "Please log in to continue")
		return
	}
	id, err := getIDFromURL(r, "id")
	if err != nil {
		sendError(w, http.StatusBadRequest, "book id must be a number")
		return
	}
	book, err := getBookByID(id)
	if err != nil {
		sendError(w, http.StatusNotFound, "book not found")
		return
	}
	if book.OwnerID != userID {
		sendError(w, http.StatusForbidden, "you can only add a cover to your own books")
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, 5<<20) // 5 MB max
	file, _, err := r.FormFile("cover")
	if err != nil {
		sendError(w, http.StatusBadRequest, "cover file missing or larger than 5MB")
		return
	}
	defer file.Close()

	// check the real file type, not just the file name
	head := make([]byte, 512)
	n, _ := file.Read(head)
	ext := map[string]string{"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}[http.DetectContentType(head[:n])]
	if ext == "" {
		sendError(w, http.StatusBadRequest, "only JPG, PNG or WebP images are allowed")
		return
	}
	file.Seek(0, io.SeekStart)

	os.MkdirAll("uploads", 0755)
	name := strconv.Itoa(id) + "_" + strconv.FormatInt(time.Now().UnixNano(), 10) + ext
	dst, err := os.Create(filepath.Join("uploads", name))
	if err != nil {
		sendError(w, http.StatusInternalServerError, "could not save file")
		return
	}
	defer dst.Close()
	io.Copy(dst, file)

	if _, err := db.Exec("UPDATE books SET cover = ? WHERE id = ?", "/uploads/"+name, id); err != nil {
		sendError(w, http.StatusInternalServerError, "could not save cover")
		return
	}
	updated, _ := getBookByID(id)
	sendJSON(w, http.StatusOK, updated)
}