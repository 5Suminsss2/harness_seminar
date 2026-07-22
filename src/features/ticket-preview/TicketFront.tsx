interface TicketFrontProps {
  artDataUrl: string;
}

// Front is image-only — no text is ever overlaid on the generated art
// (CLAUDE.md AI 생성 규칙: "생성 이미지에는 작품명이나 문장을 직접 삽입하지
// 않을 것").
export function TicketFront({ artDataUrl }: TicketFrontProps) {
  return (
    <div className="ticket-face">
      <img className="ticket-face__art" src={artDataUrl} alt="작품의 분위기를 표현한 추상 이미지" />
    </div>
  );
}
