use serde::{Deserialize, Serialize};
use std::collections::HashMap;

fn is_zero(v: &u8) -> bool {
    *v == 0
}
fn is_false(v: &bool) -> bool {
    !*v
}
fn is_zero_u16(v: &u16) -> bool {
    *v == 0
}
#[derive(Deserialize)]
#[serde(tag = "cmd")]
pub enum Command {
    #[serde(rename = "spawn")]
    Spawn {
        id: String,
        shell: Option<String>,
        cols: u16,
        rows: u16,
    },
    #[serde(rename = "write")]
    Write { id: String, data: String },
    #[serde(rename = "resize")]
    Resize { id: String, cols: u16, rows: u16 },
    #[serde(rename = "kill")]
    Kill { id: String },
    #[serde(rename = "scroll")]
    Scroll { id: String, offset: usize },
}

#[derive(Serialize)]
#[serde(tag = "event")]
pub enum Event {
    #[serde(rename = "spawned")]
    Spawned { id: String },
    #[serde(rename = "state")]
    State {
        id: String,
        cells: HashMap<String, Vec<CellJson>>,
        #[serde(rename = "cursorX")]
        cursor_x: usize,
        #[serde(rename = "cursorY")]
        cursor_y: usize,
        cols: usize,
        rows: usize,
        #[serde(rename = "cursorVisible")]
        cursor_visible: bool,
        #[serde(rename = "cursorStyle", skip_serializing_if = "is_zero")]
        cursor_style: u8,
        #[serde(rename = "appCursorKeys", skip_serializing_if = "is_false")]
        app_cursor_keys: bool,
        #[serde(rename = "bracketedPaste", skip_serializing_if = "is_false")]
        bracketed_paste: bool,
        #[serde(rename = "mouseMode", skip_serializing_if = "is_zero_u16")]
        mouse_mode: u16,
        #[serde(rename = "mouseEncoding", skip_serializing_if = "is_zero_u16")]
        mouse_encoding: u16,
        #[serde(rename = "reverseVideo", skip_serializing_if = "is_false")]
        reverse_video: bool,
        #[serde(skip_serializing_if = "Option::is_none")]
        title: Option<String>,
        #[serde(rename = "scrollbackLength")]
        scrollback_length: usize,
    },
    #[serde(rename = "exit")]
    Exit { id: String, code: i32 },
    #[serde(rename = "error")]
    Error { id: String, message: String },
}

#[derive(Serialize, Clone, PartialEq)]
pub struct CellJson {
    pub char: String,
    pub fg: String,
    pub bg: String,
    #[serde(skip_serializing_if = "is_zero")]
    pub attrs: u8,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_spawn_and_resize_commands() {
        let spawn: Command =
            serde_json::from_str(r#"{"cmd":"spawn","id":"t1","cols":80,"rows":24}"#).unwrap();
        match spawn {
            Command::Spawn { id, shell, cols, rows } => {
                assert_eq!(id, "t1");
                assert!(shell.is_none());
                assert_eq!(cols, 80);
                assert_eq!(rows, 24);
            }
            _ => panic!("expected Spawn"),
        }

        let resize: Command =
            serde_json::from_str(r#"{"cmd":"resize","id":"t1","cols":120,"rows":40}"#).unwrap();
        match resize {
            Command::Resize { id, cols, rows } => {
                assert_eq!(id, "t1");
                assert_eq!((cols, rows), (120, 40));
            }
            _ => panic!("expected Resize"),
        }
    }

    #[test]
    fn skips_default_zero_fields_in_state_event() {
        let ev = Event::State {
            id: "t1".to_string(),
            cells: HashMap::new(),
            cursor_x: 0,
            cursor_y: 0,
            cols: 80,
            rows: 24,
            cursor_visible: true,
            cursor_style: 0,
            app_cursor_keys: false,
            bracketed_paste: false,
            mouse_mode: 0,
            mouse_encoding: 0,
            reverse_video: false,
            title: None,
            scrollback_length: 0,
        };
        let serialized = serde_json::to_string(&ev).unwrap();
        assert!(!serialized.contains("cursorStyle"));
        assert!(!serialized.contains("mouseMode"));
        assert!(!serialized.contains("title"));
    }
}
