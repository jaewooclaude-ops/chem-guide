# 전체 순위 만들기 (안 해도 됩니다)

지금은 친구끼리 **링크를 주고받아** 순위를 겨룹니다. 링크 없이 모두가 자동으로 한 순위표에 오르게 하려면 기록을 모아 둘 저장소가 필요합니다. 구글 Firebase로 만들 수 있습니다.

1. https://console.firebase.google.com 에서 구글 계정으로 들어가 **프로젝트 만들기**를 누릅니다.
2. 왼쪽 메뉴에서 **Realtime Database**를 찾아 **데이터베이스 만들기**를 누르고, 잠금 모드로 시작합니다.
3. **규칙** 탭의 내용을 모두 지우고 아래를 붙여 넣은 뒤 **게시**를 누릅니다.

```json
{
  "rules": {
    "today": {
      "$day": {
        ".read": true,
        "$id": {
          ".write": "!data.exists() && newData.exists() && $day.matches(/^20[0-9]{6}$/) && $id.matches(/^[a-z2-9]{8}$/)",
          ".validate": "newData.hasChildren(['별', '점', '초'])",
          "별": { ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 8" },
          "점": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 100" },
          "초": { ".validate": "newData.isNumber() && newData.val() > 0 && newData.val() < 1000000" },
          "$other": { ".validate": false }
        }
      }
    }
  }
}
```

4. **데이터** 탭 위쪽에 보이는 주소(`https://…firebasedatabase.app` 또는 `https://…firebaseio.com`)를 복사합니다.
5. `index.html`에서 `const 랭킹서버 = window.__랭킹서버 || '';`를 찾아 작은따옴표 사이에 그 주소를 넣습니다. 끝의 `/`는 빼세요.

한 번 올린 기록은 고칠 수 없습니다. 점수는 각자의 휴대폰이 계산해서 보내므로, 마음먹고 속이는 사람까지 막지는 못합니다.
