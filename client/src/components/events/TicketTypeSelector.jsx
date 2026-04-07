import { formatINR } from '../../utils/formatCurrency';

export default function TicketTypeSelector({ ticketTypes = [], selected, onSelect }) {
  return (
    <div className="space-y-3">
      {ticketTypes.map(tt => {
        const remaining = tt.quantityAvailable - (tt.quantitySold || 0);
        const isSoldOut = remaining <= 0;
        const isSelected = selected?.id === tt.id;

        return (
          <button
            key={tt.id}
            type="button"
            disabled={isSoldOut}
            onClick={() => !isSoldOut && onSelect(tt)}
            className={`w-full text-left p-4 rounded-xl border transition-all duration-150 ${
              isSelected
                ? 'border-brand-500 bg-brand-800 ring-1 ring-brand-500'
                : isSoldOut
                ? 'border-brand-800 bg-brand-950 opacity-50 cursor-not-allowed'
                : 'border-brand-800 bg-brand-900 hover:border-brand-600 hover:bg-brand-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-brand-500' : 'border-brand-600'}`}>
                  {isSelected && <div className="w-2 h-2 rounded-full bg-brand-500" />}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{tt.name}</p>
                  <p className="text-brand-400 text-xs">{remaining > 0 ? `${remaining} left` : 'Sold out'}</p>
                </div>
              </div>
              <span className="text-brand-200 font-bold text-base">
                {tt.price === 0 ? 'Free' : formatINR(tt.price)}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
