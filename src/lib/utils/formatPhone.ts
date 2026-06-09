export const formatPhone = (val: string) => {
    if (!val || val.trim() === '+') return '';
    const digits = val.replace(/\D/g, '');
    if (!digits) return '';

    let res = '+';
    if (digits.startsWith('502')) {
        if (digits.length <= 3) res += digits;
        else if (digits.length <= 7) res += `${digits.slice(0, 3)} ${digits.slice(3)}`;
        else res += `${digits.slice(0, 3)} ${digits.slice(3, 7)} ${digits.slice(7, 11)}`;
    } else {
        if (digits.length <= 3) res += digits;
        else if (digits.length <= 7) res += `${digits.slice(0, 3)} ${digits.slice(3)}`;
        else res += `${digits.slice(0, 3)} ${digits.slice(3, 7)} ${digits.slice(7, 15)}`;
    }
    return res;
};
