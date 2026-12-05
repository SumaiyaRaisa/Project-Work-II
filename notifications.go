package main

// OBJECTIVE: notifications, so a person knows when someone messages them
// or asks to borrow their book.
//
// The story:
//   1. Something happens (a message, a borrow request). The server saves
//      one row in the "notifications" table for the person who should know.
//   2. The website asks GET /notifications every few seconds and shows a
//      bell with the number of unread notifications.
//   3. When the person opens the bell, POST /notifications/read marks
//      everything as read.

import (
	"net/http"
)

// Notification = one line in the bell list
type Notification struct {
	ID        int    `json:"id"`
	Text      string `json:"text"`
	Link      string `json:"link"` // the page to open when it is clicked
	IsRead    bool   `json:"is_read"`
	CreatedAt string `json:"created_at"`
}

// addNotification saves a notification for one user.
// RULE: never call it while you are still looping over rows from another query.
func addNotification(userID int, text, link string) {
	db.Exec("INSERT INTO notifications (user_id, text, link, is_read, created_at) VALUES (?, ?, ?, 0, ?)",
		userID, text, link, now())
}

// getUserName finds a user's name, to write "Priya sent you a message".
// If the user is not found, it returns "Someone".
func getUserName(id int) string {
	name := "Someone"
	db.QueryRow("SELECT name FROM users WHERE id = ?", id).Scan(&name)
	return name
}

// GET /notifications  (login needed)
// -> my newest 20 notifications + how many of all of them are unread
func myNotificationsHandler(w http.ResponseWriter, r *http.Request) {
	userID, err := getLoggedInUserID(r)
	if err != nil {
		sendError(w, http.StatusUnauthorized, err.Error())
		return
	}

	rows, err := db.Query(`SELECT id, text, link, is_read, created_at FROM notifications
		WHERE user_id = ? ORDER BY id DESC LIMIT 20`, userID)
	if err != nil {
		sendError(w, http.StatusInternalServerError, "could not load notifications")
		return
	}
	list := []Notification{}
	for rows.Next() {
		var n Notification
		rows.Scan(&n.ID, &n.Text, &n.Link, &n.IsRead, &n.CreatedAt)
		list = append(list, n)
	}
	rows.Close() // finish this loop BEFORE running another query

	var unread int
	db.QueryRow("SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0",
		userID).Scan(&unread)

	sendJSON(w, http.StatusOK, map[string]any{"items": list, "unread": unread})
}

// POST /notifications/read  (login needed) -> mark all my notifications as read
func readNotificationsHandler(w http.ResponseWriter, r *http.Request) {
	userID, err := getLoggedInUserID(r)
	if err != nil {
		sendError(w, http.StatusUnauthorized, err.Error())
		return
	}

	db.Exec("UPDATE notifications SET is_read = 1 WHERE user_id = ?", userID)
	sendJSON(w, http.StatusOK, map[string]string{"message": "marked as read"})
}
