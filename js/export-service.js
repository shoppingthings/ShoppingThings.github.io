// js/export-service.js

/**
 * Blob 데이터를 파일로 다운로드합니다.
 * @param {Blob} blob 
 * @param {string} filename 
 */
function downloadBlob(blob, filename) {
    if (!blob) throw new Error('Blob creation failed');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
}

/**
 * 현재 웹페이지 내용을 PNG 이미지로 내보냅니다.
 * (htmlToImage 라이브러리, state, showToast, getIcon 함수에 의존)
 */
async function exportToPNG() {
    // 필요한 전역 객체/함수(state, htmlToImage, showToast, getIcon)가
    // 메인 스크립트나 CDN을 통해 로드되었다고 가정하고 사용합니다.
    
    const targetElement = document.getElementById('main-content');
    if (!targetElement) return;

    const date = new Date();
    const dateStr = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;

    function cleanup() {
        // hideToast 함수는 메인 스크립트에 정의되어 있어야 함
        if (typeof hideToast === 'function') hideToast('export');
        document.body.classList.remove('exporting');
        document.getElementById('gnb')?.classList.remove('hidden');
    }

    try {
        // showToast, getIcon 함수는 메인 스크립트에 정의되어 있어야 함
        if (typeof showToast === 'function') {
            showToast('export', '이미지 준비 중입니다...', 0, getIcon('Loader', 18, 'animate-spin'), true);
        }
        document.body.classList.add('exporting');
        document.getElementById('gnb')?.classList.add('hidden');

        // 캡처에서 제외할 요소 필터링
        const filterNode = (node) => {
            if (node.id === 'toast-container') return false;
            if (node.id === 'notif-backdrop') return false;
            if (node.id === 'notif-stack') return false;
            if (node.id === 'tutorial-popup') return false;
            if (node.classList?.contains('no-print-target')) return false;
            if (node.classList?.contains('btn-tuto-mobile')) return false;
            return !node.classList?.contains('no-print-target');
        };

        const options = {
            // state 변수는 메인 스크립트에 정의되어 있어야 함
            backgroundColor: typeof state !== 'undefined' && state.theme === 'dark' ? '#0f172a' : '#f8fafc',
            cacheBust: true,
            useCORS: true,
            skipOnError: true,
            filter: filterNode,
            pixelRatio: 2 // 해상도 2배 (선명하게)
        };

        // html-to-image 실행 (CDN으로 로드된 라이브러리에 의존)
        const blob = await htmlToImage.toBlob(document.body, options);

        if (!blob) throw new Error('이미지 생성 결과가 비어있습니다.');
        downloadBlob(blob, `ShoppingThings_List_${dateStr}.png`);

    } catch(e) {
        console.error("Export Error:", e);
        let msg = e.message || e;
        if (e.type === 'error') msg = '이미지 리소스 보안 에러';
        
        if (typeof showToast === 'function') {
           showToast('error', '저장 실패: ' + msg, 4000, getIcon('AlertCircle', 18));
        } else {
           alert('저장 실패: ' + msg);
        }
    } finally {
        cleanup();
    }
}