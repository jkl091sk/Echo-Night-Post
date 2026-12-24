// Echo: Night Post. A standalone Windows window on the system WebView2 runtime.
package main

import (
	"net/url"
	"os"
	"path/filepath"
	"syscall"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
)

var (
	user32         = syscall.NewLazyDLL("user32.dll")
	getWindowLong  = user32.NewProc("GetWindowLongPtrW")
	setWindowLong  = user32.NewProc("SetWindowLongPtrW")
	setWindowPos   = user32.NewProc("SetWindowPos")
	showWindow     = user32.NewProc("ShowWindow")
	getPlacement   = user32.NewProc("GetWindowPlacement")
	setPlacement   = user32.NewProc("SetWindowPlacement")
	monitorFromWin = user32.NewProc("MonitorFromWindow")
	getMonitorInfo = user32.NewProc("GetMonitorInfoW")
	messageBox     = user32.NewProc("MessageBoxW")
	setDPIAware    = user32.NewProc("SetProcessDPIAware")
)

type rect struct{ L, T, R, B int32 }
type monitorInfo struct {
	Size          uint32
	Monitor, Work rect
	Flags         uint32
}
type placement struct {
	Length, Flags, ShowCmd uint32
	Min, Max               [2]int32
	Normal                 rect
}

var (
	full  bool
	style uintptr
	saved placement
)

func toggle(hwnd uintptr) bool {
	gwlStyle := ^uintptr(15) // -16
	const overlapped = 0x00CF0000
	if !full {
		style, _, _ = getWindowLong.Call(hwnd, gwlStyle)
		saved.Length = uint32(unsafe.Sizeof(saved))
		getPlacement.Call(hwnd, uintptr(unsafe.Pointer(&saved)))
		mi := monitorInfo{}
		mi.Size = uint32(unsafe.Sizeof(mi))
		m, _, _ := monitorFromWin.Call(hwnd, 2)
		getMonitorInfo.Call(m, uintptr(unsafe.Pointer(&mi)))
		setWindowLong.Call(hwnd, gwlStyle, style&^uintptr(overlapped))
		r := mi.Monitor
		setWindowPos.Call(hwnd, 0, uintptr(r.L), uintptr(r.T), uintptr(r.R-r.L), uintptr(r.B-r.T), 0x0020|0x0040)
	} else {
		setWindowLong.Call(hwnd, gwlStyle, style)
		setPlacement.Call(hwnd, uintptr(unsafe.Pointer(&saved)))
		setWindowPos.Call(hwnd, 0, 0, 0, 0, 0, 0x0001|0x0002|0x0004|0x0020)
	}
	full = !full
	return full
}

func fail(text string) {
	t, _ := syscall.UTF16PtrFromString(text)
	c, _ := syscall.UTF16PtrFromString("Эхо: ночная почта")
	messageBox.Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), 0x10)
}

func main() {
	setDPIAware.Call()
	base, err := os.UserCacheDir()
	if err != nil {
		base = os.TempDir()
	}
	dir := filepath.Join(base, "EchoNightPost")
	os.MkdirAll(dir, 0o755)
	exe, err := os.Executable()
	if err != nil {
		fail("Не удалось определить папку игры.")
		return
	}
	file := filepath.Join(filepath.Dir(exe), "game", "index.html")
	if _, err := os.Stat(file); err != nil {
		fail("Не найдена папка game рядом с программой. Распакуйте архив целиком.")
		return
	}
	w := webview2.NewWithOptions(webview2.WebViewOptions{
		DataPath:      filepath.Join(dir, "data"),
		AutoFocus:     true,
		WindowOptions: webview2.WindowOptions{IconId: 1, Title: "Эхо: ночная почта", Width: 1280, Height: 900, Center: true},
	})
	if w == nil {
		fail("Нужен компонент Microsoft Edge WebView2 Runtime. Установите его с сайта Microsoft и запустите игру снова.")
		return
	}
	defer w.Destroy()
	hwnd := uintptr(w.Window())
	w.Bind("toggleFull", func() bool { return toggle(hwnd) })
	w.Bind("quitGame", func() { w.Terminate() })
	showWindow.Call(hwnd, 3) // maximized
	w.Navigate((&url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(file)}).String())
	w.Run()
}
