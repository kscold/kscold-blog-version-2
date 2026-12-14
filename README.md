# [KSCOLD Blog](https://kscold.com)

개발자 **김승찬(kscold)**입니다. 개발하면서 배운 지식과 경험을 기록하고, 같은 고민을 하는 사람들과 나누려고 이 블로그를 만들었습니다.

다른 개발자들의 글을 읽다 보면 “이렇게 해결했다”는 말보다 “이것도 해봤는데 안 되더라”는 한 줄이 더 반가울 때가 있습니다. 저도 막 그걸 해보려던 참이었거든요.

그래서 저도 **어디서 막혔고, 뭘 시도했고, 왜 그 방법을 택했는지**까지 적어두려 합니다. 제가 한 삽질이 누군가의 시간을 조금이라도 아껴줄 수 있으면 좋겠습니다.

## 기록을 남기고 찾는 방법

- [Blog](https://kscold.com/blog)에는 서비스를 만들고 운영하면서 겪은 문제와 해결 과정을 씁니다.
- [Feed](https://kscold.com/feed)에는 새로 알게 된 사실이나 짧은 생각, 함께 읽고 싶은 글을 남깁니다.
- [Vault](https://kscold.com/vault)에서는 공부하며 정리한 옵시디언 노트와 노트 사이의 연결을 살펴볼 수 있습니다.
- **AI Agent**에게 질문하면 관련 글과 노트를 찾아 답변과 함께 원문 링크를 보여줍니다.

## 기술 구성

| 영역                     | 주요 기술                                           | 역할                                                      |
| ------------------------ | --------------------------------------------------- | --------------------------------------------------------- |
| [웹](./apps/web)         | Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 | 글의 서버 렌더링, Markdown·Mermaid 표시, 노트 그래프 탐색 |
| [API](./apps/api)        | Spring Boot 4.2 · Java 25 · MongoDB                 | 콘텐츠 저장, 열람 권한 확인, 가상 스레드 기반 요청 처리   |
| [AI Agent](./apps/agent) | Python · LangGraph · Qdrant · OpenAI                | 키워드·벡터 검색, 답변 생성과 출처 연결                   |

질문을 받은 API는 [열람 권한](./apps/api/src/main/java/com/kscold/blog/vault/agent/application/service/VaultAgentAccessScopeResolver.java)을 확인한 뒤 질문과 검색 범위를 **gRPC**로 Agent에 전달합니다.
Agent가 [관련 기록](./apps/agent/src/agent/tools/search.py)을 검색해 답변을 생성하면, API가 **SSE**로 답변과 출처를 브라우저에 보냅니다.

---

김승찬 · Colding · [라이선스](./LICENSE.md)
