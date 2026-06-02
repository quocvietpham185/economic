import { create } from 'zustand';
import { EventBus } from './EventBus';

interface AnalyticsState {
  trades: number;
  rejectedTrades: number;
  buys: number;
  sells: number;
  teachingMoments: number;
  riskFlags: string[];
  mentorHint: string;
}

export const useAnalyticsStore = create<AnalyticsState>(() => ({
  trades: 0,
  rejectedTrades: 0,
  buys: 0,
  sells: 0,
  teachingMoments: 0,
  riskFlags: [],
  mentorHint: 'Mentor đang quan sát phong cách ra quyết định của bạn.',
}));

class AnalyticsEngineClass {
  private bootstrapped = false;

  bootstrap() {
    if (this.bootstrapped) return;
    this.bootstrapped = true;

    EventBus.on('trade.executed', (event) => {
      const payload = event.payload as { side?: string; qty?: number; value?: number };
      useAnalyticsStore.setState((state) => {
        const riskFlags = [...state.riskFlags];
        if ((payload.value || 0) > 25_000_000 && !riskFlags.includes('position_size')) {
          riskFlags.unshift('position_size');
          EventBus.emit(
            'mentor.teaching_moment',
            {
              title: 'Vị thế lớn',
              message: 'Bạn vừa đặt một lệnh lớn. Hãy kiểm tra tỷ trọng danh mục trước khi tăng rủi ro.',
              tag: 'position_size',
            },
            'AnalyticsEngine',
          );
        }

        const trades = state.trades + 1;
        if (trades >= 5 && !riskFlags.includes('overtrading')) {
          riskFlags.unshift('overtrading');
          EventBus.emit(
            'mentor.teaching_moment',
            {
              title: 'Dấu hiệu overtrading',
              message: 'Bạn giao dịch khá dày. Mentor sẽ ưu tiên nhắc về kỷ luật và phí cơ hội.',
              tag: 'overtrading',
            },
            'AnalyticsEngine',
          );
        }

        return {
          trades,
          buys: state.buys + (payload.side === 'BUY' ? 1 : 0),
          sells: state.sells + (payload.side === 'SELL' ? 1 : 0),
          riskFlags: riskFlags.slice(0, 6),
          mentorHint: buildMentorHint(riskFlags),
        };
      });
    });

    EventBus.on('trade.rejected', () => {
      useAnalyticsStore.setState((state) => ({
        rejectedTrades: state.rejectedTrades + 1,
        mentorHint: 'Có lệnh bị từ chối. Hãy kiểm tra tiền mặt, số lượng nắm giữ và quy mô lệnh.',
      }));
    });

    EventBus.on('mentor.teaching_moment', () => {
      useAnalyticsStore.setState((state) => ({ teachingMoments: state.teachingMoments + 1 }));
    });
  }
}

function buildMentorHint(flags: string[]) {
  if (flags.includes('overtrading')) return 'Bạn có xu hướng giao dịch nhiều. Bài học nên tập trung vào kỷ luật.';
  if (flags.includes('position_size')) return 'Bạn hay dùng vị thế lớn. Mentor sẽ nhắc quản trị tỷ trọng.';
  return 'Phong cách giao dịch hiện cân bằng. Tiếp tục quan sát thêm.';
}

export const AnalyticsEngine = new AnalyticsEngineClass();
