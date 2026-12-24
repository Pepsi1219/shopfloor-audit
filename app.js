window.APP_VER = '0.1.24';
(function(){
  function bar(msg, key, params){
    var el = document.getElementById('errbar');
    if (!el) { el = document.createElement('div'); el.id = 'errbar'; el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99;background:#fbe6e6;color:#8e0b20;font:13px/1.4 sans-serif;padding:10px 16px;border-top:3px solid #c8102e;white-space:pre-wrap'; (document.body || document.documentElement).appendChild(el); }
    var translationKey = key || 'common.globalError';
    var translationParams = Object.assign({version:window.APP_VER}, params || {});
    if (!key) translationParams.message = msg;
    el.setAttribute('data-i18n', translationKey);
    el.setAttribute('data-i18n-params', JSON.stringify(translationParams));
    el.textContent = window.I18N.t(translationKey, translationParams);
  }
  window.__showErr = bar;
  window.addEventListener('error', function(e){ bar((e.message || 'script error') + (e.lineno ? ' @ บรรทัด ' + e.lineno + ':' + e.colno : '')); });
  window.addEventListener('unhandledrejection', function(e){ bar(String(e.reason && e.reason.message || e.reason)); });
  setTimeout(function(){ if (!window.__APP_OK) bar('สคริปต์หลักไม่ทำงาน (ไม่ได้เริ่มภายใน 15 วินาที)'); }, 15000);
})();

var NiseQR=(function(){var M={};function R(n){return M[n.replace("./","")];}
M["QRMode"]=(function(){var module={exports:{}};
module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};
return module.exports;})();
M["QRErrorCorrectLevel"]=(function(){var module={exports:{}};
module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};
return module.exports;})();
M["QRMaskPattern"]=(function(){var module={exports:{}};
module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};
return module.exports;})();
M["QRMath"]=(function(){var module={exports:{}};
var QRMath = {
	glog : function(n) {
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		return QRMath.LOG_TABLE[n];
	},
	gexp : function(n) {
		while (n < 0) {
			n += 255;
		}
		while (n >= 256) {
			n -= 255;
		}
		return QRMath.EXP_TABLE[n];
	},
	EXP_TABLE : new Array(256),
	LOG_TABLE : new Array(256)
};
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}
module.exports = QRMath;
return module.exports;})();
M["QRPolynomial"]=(function(){var module={exports:{}};
var QRMath = R('./QRMath');
function QRPolynomial(num, shift) {
	if (num.length === undefined) {
		throw new Error(num.length + "/" + shift);
	}
	var offset = 0;
	while (offset < num.length && num[offset] === 0) {
		offset++;
	}
	this.num = new Array(num.length - offset + shift);
	for (var i = 0; i < num.length - offset; i++) {
		this.num[i] = num[i + offset];
	}
}
QRPolynomial.prototype = {
	get : function(index) {
		return this.num[index];
	},
	getLength : function() {
		return this.num.length;
	},
	multiply : function(e) {
		var num = new Array(this.getLength() + e.getLength() - 1);
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
		return new QRPolynomial(num, 0);
	},
	mod : function(e) {
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
		var num = new Array(this.getLength() );
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
		return new QRPolynomial(num, 0).mod(e);
	}
};
module.exports = QRPolynomial;
return module.exports;})();
M["QRBitBuffer"]=(function(){var module={exports:{}};
function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}
QRBitBuffer.prototype = {
	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	getLengthInBits : function() {
		return this.length;
	},
	putBit : function(bit) {
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
		this.length++;
	}
};
module.exports = QRBitBuffer;
return module.exports;})();
M["QR8bitByte"]=(function(){var module={exports:{}};
var QRMode = R('./QRMode');
function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}
QR8bitByte.prototype = {
	getLength : function() {
		return this.data.length;
	},
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};
module.exports = QR8bitByte;
return module.exports;})();
M["QRRSBlock"]=(function(){var module={exports:{}};
var QRErrorCorrectLevel = R('./QRErrorCorrectLevel');
function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
}
QRRSBlock.RS_BLOCK_TABLE = [
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12],
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16]
];
QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
	var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}
	var length = rsBlock.length / 3;
	var list = [];
	for (var i = 0; i < length; i++) {
		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];
		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );
		}
	}
	return list;
};
QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {
	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};
module.exports = QRRSBlock;
return module.exports;})();
M["QRUtil"]=(function(){var module={exports:{}};
var QRMode = R('./QRMode');
var QRPolynomial = R('./QRPolynomial');
var QRMath = R('./QRMath');
var QRMaskPattern = R('./QRMaskPattern');
var QRUtil = {
    PATTERN_POSITION_TABLE : [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
    ],
    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),
    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },
    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );
        }
        return (data << 12) | d;
    },
    getBCHDigit : function(data) {
        var digit = 0;
        while (data !== 0) {
            digit++;
            data >>>= 1;
        }
        return digit;
    },
    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },
    getMask : function(maskPattern, i, j) {
        switch (maskPattern) {
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;
        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },
    getErrorCorrectPolynomial : function(errorCorrectLength) {
        var a = new QRPolynomial([1], 0);
        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }
        return a;
    },
    getLengthInBits : function(mode, type) {
        if (1 <= type && type < 10) {
            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }
        } else if (type < 27) {
            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }
        } else if (type < 41) {
            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }
        } else {
            throw new Error("type:" + type);
        }
    },
    getLostPoint : function(qrCode) {
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0;
        var col = 0;
        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount; col++) {
                var sameCount = 0;
                var dark = qrCode.isDark(row, col);
                for (var r = -1; r <= 1; r++) {
                    if (row + r < 0 || moduleCount <= row + r) {
                        continue;
                    }
                    for (var c = -1; c <= 1; c++) {
                        if (col + c < 0 || moduleCount <= col + c) {
                            continue;
                        }
                        if (r === 0 && c === 0) {
                            continue;
                        }
                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }
                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }
        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }
        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row, col + 1) &&
                         qrCode.isDark(row, col + 2) &&
                         qrCode.isDark(row, col + 3) &&
                         qrCode.isDark(row, col + 4) &&
                        !qrCode.isDark(row, col + 5) &&
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }
        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }
        var darkCount = 0;
        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;
        return lostPoint;
    }
};
module.exports = QRUtil;
return module.exports;})();
M["index"]=(function(){var module={exports:{}};
var QR8bitByte = R('./QR8bitByte');
var QRUtil = R('./QRUtil');
var QRPolynomial = R('./QRPolynomial');
var QRRSBlock = R('./QRRSBlock');
var QRBitBuffer = R('./QRBitBuffer');
function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}
QRCode.prototype = {
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},
	getModuleCount : function() {
		return this.moduleCount;
	},
	make : function() {
		if (this.typeNumber < 1 ){
			var typeNumber = 1;
			for (typeNumber = 1; typeNumber < 40; typeNumber++) {
				var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);
				var buffer = new QRBitBuffer();
				var totalDataCount = 0;
				for (var i = 0; i < rsBlocks.length; i++) {
					totalDataCount += rsBlocks[i].dataCount;
				}
				for (var x = 0; x < this.dataList.length; x++) {
					var data = this.dataList[x];
					buffer.put(data.mode, 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	makeImpl : function(test, maskPattern) {
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		for (var row = 0; row < this.moduleCount; row++) {
			this.modules[row] = new Array(this.moduleCount);
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;
			}
		}
		this.setupPositionProbePattern(0, 0);
		this.setupPositionProbePattern(this.moduleCount - 7, 0);
		this.setupPositionProbePattern(0, this.moduleCount - 7);
		this.setupPositionAdjustPattern();
		this.setupTimingPattern();
		this.setupTypeInfo(test, maskPattern);
		if (this.typeNumber >= 7) {
			this.setupTypeNumber(test);
		}
		if (this.dataCache === null) {
			this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
		}
		this.mapData(this.dataCache, maskPattern);
	},
	setupPositionProbePattern : function(row, col)  {
		for (var r = -1; r <= 7; r++) {
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			for (var c = -1; c <= 7; c++) {
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) ||
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) ||
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}
		}
	},
	getBestMaskPattern : function() {
		var minLostPoint = 0;
		var pattern = 0;
		for (var i = 0; i < 8; i++) {
			this.makeImpl(true, i);
			var lostPoint = QRUtil.getLostPoint(this);
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
		return pattern;
	},
	createMovieClip : function(target_mc, instance_name, depth) {
		var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
		var cs = 1;
		this.make();
		for (var row = 0; row < this.modules.length; row++) {
			var y = row * cs;
			for (var col = 0; col < this.modules[row].length; col++) {
				var x = col * cs;
				var dark = this.modules[row][col];
				if (dark) {
					qr_mc.beginFill(0, 100);
					qr_mc.moveTo(x, y);
					qr_mc.lineTo(x + cs, y);
					qr_mc.lineTo(x + cs, y + cs);
					qr_mc.lineTo(x, y + cs);
					qr_mc.endFill();
				}
			}
		}
		return qr_mc;
	},
	setupTimingPattern : function() {
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	setupPositionAdjustPattern : function() {
		var pos = QRUtil.getPatternPosition(this.typeNumber);
		for (var i = 0; i < pos.length; i++) {
			for (var j = 0; j < pos.length; j++) {
				var row = pos[i];
				var col = pos[j];
				if (this.modules[row][col] !== null) {
					continue;
				}
				for (var r = -2; r <= 2; r++) {
					for (var c = -2; c <= 2; c++) {
						if (Math.abs(r) === 2 ||
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	setupTypeNumber : function(test) {
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	setupTypeInfo : function(test, maskPattern) {
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
		for (var v = 0; v < 15; v++) {
			mod = (!test && ( (bits >> v) & 1) === 1);
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
		for (var h = 0; h < 15; h++) {
			mod = (!test && ( (bits >> h) & 1) === 1);
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
		this.modules[this.moduleCount - 8][8] = (!test);
	},
	mapData : function(data, maskPattern) {
		var inc = -1;
		var row = this.moduleCount - 1;
		var bitIndex = 7;
		var byteIndex = 0;
		for (var col = this.moduleCount - 1; col > 0; col -= 2) {
			if (col === 6) col--;
			while (true) {
				for (var c = 0; c < 2; c++) {
					if (this.modules[row][col - c] === null) {
						var dark = false;
						if (byteIndex < data.length) {
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
						}
						var mask = QRUtil.getMask(maskPattern, row, col - c);
						if (mask) {
							dark = !dark;
						}
						this.modules[row][col - c] = dark;
						bitIndex--;
						if (bitIndex === -1) {
							byteIndex++;
							bitIndex = 7;
						}
					}
				}
				row += inc;
				if (row < 0 || this.moduleCount <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}
	}
};
QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;
QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	var buffer = new QRBitBuffer();
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}
	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" +
            buffer.getLengthInBits() +
            ">" +
            totalDataCount * 8 +
            ")");
	}
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}
	while (true) {
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD0, 8);
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD1, 8);
	}
	return QRCode.createBytes(buffer, rsBlocks);
};
QRCode.createBytes = function(buffer, rsBlocks) {
	var offset = 0;
	var maxDcCount = 0;
	var maxEcCount = 0;
	var dcdata = new Array(rsBlocks.length);
	var ecdata = new Array(rsBlocks.length);
	for (var r = 0; r < rsBlocks.length; r++) {
		var dcCount = rsBlocks[r].dataCount;
		var ecCount = rsBlocks[r].totalCount - dcCount;
		maxDcCount = Math.max(maxDcCount, dcCount);
		maxEcCount = Math.max(maxEcCount, ecCount);
		dcdata[r] = new Array(dcCount);
		for (var i = 0; i < dcdata[r].length; i++) {
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);
		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
		}
	}
	var totalCodeCount = 0;
	for (var y = 0; y < rsBlocks.length; y++) {
		totalCodeCount += rsBlocks[y].totalCount;
	}
	var data = new Array(totalCodeCount);
	var index = 0;
	for (var z = 0; z < maxDcCount; z++) {
		for (var s = 0; s < rsBlocks.length; s++) {
			if (z < dcdata[s].length) {
				data[index++] = dcdata[s][z];
			}
		}
	}
	for (var xx = 0; xx < maxEcCount; xx++) {
		for (var t = 0; t < rsBlocks.length; t++) {
			if (xx < ecdata[t].length) {
				data[index++] = ecdata[t][xx];
			}
		}
	}
	return data;
};
module.exports = QRCode;
return module.exports;})();
return {QRCode:M["index"],L:M["QRErrorCorrectLevel"]};})();

const ASSESSMENT_SECTIONS = [
  {key:'6S',name:'6ส (6S)',th:'6ส',en:'6S',w:23,color:'#2E7D4E'},
  {key:'SW',name:'มาตรฐานการทำงาน (SW)',th:'มาตรฐานการทำงาน',en:'Standard Work',w:13,color:'#1F4E78'},
  {key:'LM',name:'การจัดการไลน์ (LM)',th:'การจัดการไลน์',en:'Line Management',w:16,color:'#5A3EA0'},
  {key:'VM',name:'การจัดการที่มองเห็นได้ (VM)',th:'การจัดการที่มองเห็นได้',en:'Visual Management',w:13,color:'#9A6A00'},
  {key:'MM',name:'การจัดการกำลังคน (MM)',th:'การจัดการกำลังคน',en:'Manpower Management',w:10,color:'#127A86'},
  {key:'QM',name:'การจัดการคุณภาพ (QM)',th:'การจัดการคุณภาพ',en:'Quality Management',w:16,color:'#B5531C'},
  {key:'PR',name:'ผลการดำเนินงาน (PR)',th:'ผลการดำเนินงาน',en:'Performance Results',w:3,color:'#7A4A26'},
  {key:'KN',name:'ความรู้ (KN)',th:'ความรู้',en:'Knowledge',w:6,color:'#5B6B82'}
];
const CATS = [];

 
 
let LANG = I18N.getLocale();
let THEME = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
const LOCALE_NAMES = {th:'ภาษาไทย',en:'English',vi:'Tiếng Việt',lo:'ພາສາລາວ'};

const I18N_NODE_SOURCE = new WeakMap();
const I18N_ATTR_SOURCE = new WeakMap();
const I18N_ATTR_KEYS = {
  'aria-label':'data-i18n-aria-label',
  title:'data-i18n-title',
  placeholder:'data-i18n-placeholder',
  alt:'data-i18n-alt'
};
const TText = text => {
  let value = String(text ?? '');
  if (LANG === 'th') return value;
  const map = I18N_TEXT[LANG] || {};
  Object.keys(map).sort((a,b)=>b.length-a.length).forEach(source => {
    value = value.split(source).join(map[source]);
  });
  return value;
};
function translateThaiDOM(root = document.body){
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || parent.closest('script,style,[data-t],[data-i18n],[data-i18n-dynamic]')) continue;
    if (!I18N_NODE_SOURCE.has(node)) I18N_NODE_SOURCE.set(node, node.nodeValue);
    node.nodeValue = TText(I18N_NODE_SOURCE.get(node));
  }
  root.querySelectorAll('*').forEach(el => {
    ['aria-label','title','placeholder','alt'].forEach(name => {
      const attr = el.getAttributeNode(name);
      if (!attr || el.closest('[data-i18n-dynamic]') || el.hasAttribute(I18N_ATTR_KEYS[name])) return;
      if (!I18N_ATTR_SOURCE.has(attr)) I18N_ATTR_SOURCE.set(attr, attr.value);
      attr.value = TText(I18N_ATTR_SOURCE.get(attr));
    });
  });
}
 
const assessmentItemKey = itemId => `item_${String(itemId).replace(/\./g, '_')}`;
const tCriterion = item => I18N.t(`assessment.items.${assessmentItemKey(item.itemId)}.criterion`);
const tTopic = (no, t, sub, subs) => {
  const topic = TOPIC[no], items = topic ? ITEMS.slice(topic.first, topic.first + topic.n) : [];
  if (items.length !== subs.length) throw new Error(`Assessment topic ${no} has inconsistent criterion IDs`);
  return [
    I18N.t(`assessment.topics.${no}.title`),
    I18N.t(`assessment.topics.${no}.subtitle`),
    items.map(tCriterion)
  ];
};
const translatedTopic = topic => tTopic(topic.no, topic.t, topic.sub, ITEMS.slice(topic.first, topic.first + topic.n).map(item=>item.t));
 
const gLab = g => g === 'ผ่าน' ? I18N.t('assessment.ui.pass') : g === 'ไม่ผ่าน' ? I18N.t('assessment.ui.fail') : (g || '');
const tCat = c => {
  const title = I18N.t(`assessment.sections.${c.key}`);
  const secondary = LANG === 'en' ? c.key : c.en;
  return title === secondary ? [title, ''] : [title, secondary];
};
 
const TOPIC_RULE = 'ratio';
const W_EFF = 15, W_Q = 15, W_PTP = 20, W_PROC = 50;
const TARGET = 90, MIDLINE = 75;      
const TOPICS = [], ITEMS = [];
let PROC_MAX = 0, TOPIC = {}, CAT = {}, SHORT = {}, CAT_COL = {};
let ASSESSMENT_ROWS = [];
let ASSESSMENT_VERSION_ID = '';
const LEGACY_SCORE_TOPIC_COUNTS = [2, 3, 4, 3, 3, 3, 4, 2, 2, 3, 2, 2, 3, 2, 4, 1, 2, 3, 1, 1, 2, 3, 2, 1, 3, 3, 1, 2, 1, 3, 2];
const LEGACY_SCORE_ITEM_IDS = LEGACY_SCORE_TOPIC_COUNTS.reduce((ids, count, index) => {
  for (let subNo = 1; subNo <= count; subNo++) ids.push((index + 1) + '.' + subNo);
  return ids;
}, []);
function scoresForAssessment(record){
  if (!Array.isArray(record.scores)) return null;
  const ids = record.assessment_item_ids || LEGACY_SCORE_ITEM_IDS;
  if (!Array.isArray(ids) || ids.length !== record.scores.length) return null;
  const byId = new Map(ids.map((itemId,index)=>[itemId,record.scores[index]]));
  return ITEMS.map(item=>byId.has(item.itemId) ? byId.get(item.itemId) : null);
}
function configureAssessment(rows){
  const versions = [...new Set(rows.map(row => row.assessment_version_id).filter(Boolean))];
  if (versions.length !== 1 || rows.some(row => !row.assessment_version_id)) {
    throw new Error('ข้อมูลเกณฑ์การประเมินไม่มี assessment version ที่ชัดเจน');
  }
  ASSESSMENT_VERSION_ID = versions[0];
  const topicRows = new Map();
  rows.forEach(row => {
    const section = ASSESSMENT_SECTIONS.find(item=>item.key===row.section_code);
    if (!section) throw new Error('ไม่รู้จัก section_code ใน assessment.json: ' + row.section_code);
    if (!topicRows.has(row.topic_no)) topicRows.set(row.topic_no, {section:row.section_code,title:row.topic_title,subtitle:row.topic_subtitle,points:row.topic_points,criteria:[]});
    const topic = topicRows.get(row.topic_no);
    topic.criteria.push(row);
  });
  const topicNumbers = [...topicRows.keys()].sort((a,b)=>a-b);
  ASSESSMENT_ROWS = rows.slice().sort((a,b)=>a.topic_no-b.topic_no||a.sub_no-b.sub_no).map(item => {
    const subCount = topicRows.get(item.topic_no).criteria.length;
    return {...item,sub_count:subCount,sub_points:Math.round(item.topic_points/subCount*10000)/10000};
  });
  CATS.splice(0, CATS.length, ...ASSESSMENT_SECTIONS.map(section => ({
    ...section,
    topics:topicNumbers.filter(no=>topicRows.get(no).section===section.key).map(no => {
      const topic = topicRows.get(no);
      topic.criteria.sort((a,b)=>a.sub_no-b.sub_no);
      return [no,topic.title,topic.subtitle,topic.criteria.map(item=>item.criterion),topic.points];
    })
  })).filter(category=>category.topics.length));
  TOPICS.length = 0;
  ITEMS.length = 0;
  CATS.forEach(category => {
    category.max = 0;
    category.topics.forEach(([no,title,subtitle,criteria,points],index) => {
      const tp = {no,t:title,sub:subtitle,cat:category.key,local:index+1,code:`${category.key}-${index+1}`,first:ITEMS.length,n:criteria.length,points};
      TOPICS.push(tp);
      category.max += points;
      const topicItems = topicRows.get(no).criteria;
      topicItems.forEach((item,subIndex) => ITEMS.push({
        i:ITEMS.length,
        no:`${category.key}-${index+1}.${subIndex+1}`,
        itemId:item.item_id,
        topic:no,
        t:item.criterion,
        tt:title,
        cat:category.key,
        m:1
      }));
    });
  });
  PROC_MAX = TOPICS.reduce((sum,topic)=>sum+topic.points,0);
  TOPIC = Object.fromEntries(TOPICS.map(topic=>[topic.no,topic]));
  CAT = Object.fromEntries(CATS.map(category=>[category.key,category]));
  SHORT = Object.fromEntries(CATS.map(category=>[category.key,category.key]));
  CAT_COL = Object.fromEntries(CATS.map(category=>[category.key,category.color]));
  S.touched = new Set();
  S.scores = Array(ITEMS.length).fill(0);
  S.notes = {};
  S.photos = {};
}
const PASS_MIN = 90;    
const LEVELS = [['ผ่าน',PASS_MIN,'#1f8a5b'],['ไม่ผ่าน',0,'#c23a3a']];
const level = p => p == null ? null : LEVELS.find(l => p >= l[1])[0];
function topicScore(tp, scores){
  return window.NiseRules.topicScore(tp, scores, TOPIC_RULE);
}
const hitOf = (t, a) => window.NiseRules.hitOf(t, a);
 
const ACTUAL_DEADLINE_HOUR = 10;
const kpiMissing = k => !k || ['effT','effA','qT','qA','ptpT','ptpA'].some(f => k[f] === '' || k[f] == null || isNaN(parseFloat(k[f])));
function deadlineOf(dateStr){ const [y,m,d] = dateStr.split('-').map(Number); return new Date(y, m-1, d+1, ACTUAL_DEADLINE_HOUR, 0, 0); }
const canEditKPI = () => false;
function totalOf(k, proc, zeroMissing){
  return window.NiseRules.totalOf(k, proc, zeroMissing, [W_EFF, W_Q, W_PTP, W_PROC]);
}

 
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function i18nEmpty(key, params){
  return `<div class="empty">${i18nText(key, params)}</div>`;
}
function i18nText(key, params){
  const paramsAttribute = params === undefined ? '' : ` data-i18n-params="${esc(JSON.stringify(params))}"`;
  return `<span data-i18n="${key}"${paramsAttribute}>${esc(I18N.t(key, params))}</span>`;
}
function loadErrorEmpty(error){
  return i18nEmpty('common.loadFailed', {error:String(error && error.message || error)});
}
const pad = n => String(n).padStart(2,'0');
const ymd = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const currentDate = () => ymd(new Date());
const pd = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y,m-1,d); };
const fmtInt = n => I18N.formatNumber(n, {maximumFractionDigits:0});
const localeYear = date => I18N.formatDate(date, {year:'numeric'});
const dmyFull = s => I18N.formatDate(pd(s), {day:'2-digit', month:'2-digit', year:'numeric'});
const WEEKDAY_KEYS = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const MONTH_KEYS = ['january','february','march','april','may','june','july','august','september','october','november','december'];
const localizedWeekday = (date, short) => I18N.t(`common.${short ? 'weekdaysShort' : 'weekdays'}.${WEEKDAY_KEYS[date.getDay()]}`);
const localizedMonth = (date, short) => I18N.t(`common.${short ? 'monthsShort' : 'months'}.${MONTH_KEYS[date.getMonth()]}`);
const addD = (s,n) => { const d = pd(s); d.setDate(d.getDate()+n); return ymd(d); };
const dateControlText = value => {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || '')
    ? I18N.formatDate(pd(value), {day:'2-digit', month:'2-digit', year:'numeric'})
    : '--/--/----';
};
function syncDateControl(id){
  const input = $('#'+id), control = input.closest('[data-date-control]'), today = reportToday();
  input.max = today;
  if (input.value > today) input.value = today;
  const next = control?.querySelector('[data-date-step="1"]');
  if (next) next.disabled = !input.value || input.value >= today;
  const display = control?.querySelector('[data-date-display]');
  if (display) display.textContent = dateControlText(input.value);
}
function bindDateControls(){
  document.querySelectorAll('[data-date-control]').forEach(control => {
    const input = control.querySelector('input[type="date"]');
    const sync = () => syncDateControl(input.id);
    input.addEventListener('input', sync);
    input.addEventListener('change', sync);
    control.addEventListener('click', e => {
      const step = e.target.closest('[data-date-step]');
      if (step && control.contains(step)) {
        const amount = Number(step.dataset.dateStep);
        if (!Number.isInteger(amount) || amount === 0) return;
        const today = reportToday();
        const base = input.value && input.value <= today ? input.value : today;
        const candidate = addD(base, amount);
        if (candidate > today) return;
        input.value = candidate;
        sync();
        input.dispatchEvent(new Event('change', {bubbles:true}));
      } else if (e.target !== input) {
        if (typeof input.showPicker === 'function') input.showPicker();
        else { input.focus(); input.click(); }
      }
    });
    sync();
  });
}
const dTH = s => I18N.formatDate(pd(s), {weekday:'short', day:'numeric', month:'short', year:'numeric'});
const dShort = s => I18N.formatDate(pd(s), {day:'numeric', month:'numeric'});
const cls = p => p == null ? 'c-none' : p >= TARGET ? 'c-good' : p >= MIDLINE ? 'c-mid' : 'c-bad';
const col = p => p >= TARGET ? 'var(--good)' : p >= MIDLINE ? 'var(--mid)' : 'var(--bad)';
const f1 = n => I18N.formatNumber(Math.round(n*10)/10, {minimumFractionDigits:1, maximumFractionDigits:1, useGrouping:false});
const f2Compact = n => I18N.formatNumber(Math.round(n*100)/100, {maximumFractionDigits:2, useGrouping:false});
const avg = a => a.length ? a.reduce((s,x)=>s+x,0)/a.length : null;
const store = { get(k,d){ try{ return JSON.parse(localStorage.getItem(k)) ?? d; }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} } };
function toast(t, { assertive = false } = {}){ const el = document.createElement('div'); el.className='toast'; el.setAttribute('role', assertive ? 'alert' : 'status'); el.setAttribute('aria-live', assertive ? 'assertive' : 'polite'); el.setAttribute('aria-atomic', 'true'); el.textContent=t; document.body.appendChild(el); setTimeout(()=>el.remove(),2600); }
function isoWeek(s){ const d = pd(s); d.setDate(d.getDate()+3-((d.getDay()+6)%7)); const w1 = new Date(d.getFullYear(),0,4); return 1+Math.round(((d-w1)/864e5-3+((w1.getDay()+6)%7))/7); }
function monday(s){ const d = pd(s); d.setDate(d.getDate()-((d.getDay()+6)%7)); return ymd(d); }

 
function summarize(a){
  const scores = scoresForAssessment(a);
  if (!scores) return null;
  const cats = {}; CATS.forEach(c=>cats[c.key]=0);
  const process = window.NiseRules.processScore(TOPICS, scores, TOPIC_RULE);
  TOPICS.forEach((tp, index) => { cats[tp.cat] += process.topicScores[index] || 0; });
  const proc = process.score;
  const hit = {}; CATS.forEach(c=>hit[c.key]=cats[c.key]/c.max*100);
  const k = a.k || {};
  const missing = kpiMissing(k), open = a.date ? canEditKPI(a.date) : false;
  const procPct = process.percent, total = totalOf(k, procPct, missing && !open);
  return {...a, scores, k, cats, hit, proc, procPct, effHit:hitOf(k.effT,k.effA), qHit:hitOf(k.qT,k.qA), ptpHit:hitOf(k.ptpT,k.ptpA), pct: total, grade: level(total), pendingKPI: missing && open, missingKPI: missing};
}

 
const supabaseDataReader = window.NiseSupabase.createDataReader();
const DATA_ADAPTER = window.NiseDataReader.createReadOnlyAdapter(supabaseDataReader);
function call(operation, ...args){ return DATA_ADAPTER.call(operation, ...args); }
const cache = {};
 
const CACHE_MS = 30000, cacheAt = {};
async function audits(from, to, options){
  const summaryOnly = options && options.summary === true;
  const k = from+'|'+to+'|' +(summaryOnly ? 'summary' : 'full');
  if (cache[k] && Date.now() - (cacheAt[k] || 0) > CACHE_MS) delete cache[k];
  if (!cache[k]) { cacheAt[k] = Date.now(); cache[k] = call('getAudits', from, to, options).then(r => r.map(summarize).filter(Boolean).map(a => (a.line = canonLine(a.line), a))); cache[k].catch(() => delete cache[k]); }
  return cache[k];
}
 
function autoRefresh(){
  if (document.hidden || document.querySelector('.scrim') || ['INPUT','TEXTAREA','SELECT'].includes((document.activeElement || {}).tagName)) return;
  if (PAGE === 'daily') renderDaily();
  else if (PAGE === 'line') renderLR();
  else if (PAGE === 'home') { if (!$('#h-who').hidden) showWho($('#h-who').dataset.line); else renderHome(); }
  else if (PAGE === 'assess') showLineKPI();
}
function clearCache(){ for (const k in cache) delete cache[k]; for (const k in kpiCache) delete kpiCache[k]; }

 
let LINES = [], LINFO = {}, APP_URL = '', AUDS = [], BUS = [];
let LINE_MODELS = [], AUDITOR_MODELS = [], REPORT_LINE_MODELS = [];
const reportToday = () => currentDate();
 
let CUR_BU = '';
let SHOW_ALL_AUDIT_LINES = false;
const buOf = l => (LINFO[l] && LINFO[l].bu) || '';
 
const VERIFY_BU = ['CENTER'];
const isVer = b => VERIFY_BU.includes(String(b || '').toUpperCase());
const BL = () => CUR_BU ? LINES.filter(l => buOf(l) === CUR_BU && isKPILine(l)) : LINES.filter(l => buOf(l) && !isVer(buOf(l)) && isKPILine(l));
const inBU = l => CUR_BU ? buOf(l) === CUR_BU : !!buOf(l) && !isVer(buOf(l));
let EXT_BU = [];    
const BU_ORDER = ['NYG1','NYG2','NYG3','NYG4','TRM','EA','CENTER'];
const buRank = b => { const i = BU_ORDER.indexOf(b); return i < 0 ? 99 : i; };
const buList = () => [...new Set([...BU_ORDER.slice(0, 6), ...BUS, ...LINES.map(buOf).filter(Boolean)])]
  .filter(b => !isVer(b) || isAdmin())
  .sort((a,b) => buRank(a) - buRank(b) || a.localeCompare(b));
const buName = b => b || I18N.t('common.otherBU');
const lineModelName = model => `${model.bu} ${model.line}`;
const effectiveLineModels = () => LINE_MODELS.length ? LINE_MODELS : REPORT_LINE_MODELS;
const lineModelsForBU = (bu, activeOnly) => effectiveLineModels().filter(model => model.bu === bu && (!activeOnly || model.active));
const activeLineModels = bu => effectiveLineModels().filter(model => model.active && (!bu || model.bu === bu));
const configuredReportLines = () => (CUR_BU
  ? effectiveLineModels().filter(model => model.bu === CUR_BU)
  : effectiveLineModels().filter(model => !isVer(model.bu)))
  .map(lineModelName)
  .filter((line,index,lines) => lines.findIndex(x => sameLine(x,line)) === index);
const isLineActive = line => effectiveLineModels().some(model => model.active && sameLine(lineModelName(model), line));
const isLineConfigured = line => effectiveLineModels().some(model => sameLine(lineModelName(model), line));
const isKPILine = line => !effectiveLineModels().length || isLineActive(line);
const isReportLine = line => SHOW_ALL_AUDIT_LINES || isKPILine(line);
function setBU(b){
  CUR_BU = b;
  document.querySelectorAll('.bu-bar button[data-bu]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.bu === (b || '*'))));
  document.querySelectorAll('.bcard').forEach(card => {
    const selected = !!b && card.dataset.bu === b;
    card.classList.toggle('is-selected', selected);
    card.querySelector('.bcard-select')?.setAttribute('aria-pressed', String(selected));
  });
}
const lineNo = l => { const m = String(l).match(/\d+/); return m ? +m[0] : null; };
const normL = x => String(x || '').trim().replace(/\s+/g, ' ').toUpperCase();
const sameLine = (a, b) => normL(a) === normL(b);
 
const rawLine = l => (LINFO[l] && LINFO[l].line) || l;
const lineLab = l => { const r = rawLine(l), b = buOf(l); return r === l && b && l.toUpperCase().indexOf(b + ' ') === 0 ? l.slice(b.length + 1) : r; };    
function canonLine(x){ if (!x || LINES.includes(x)) return x; const m = LINES.filter(l => sameLine(rawLine(l), x) || sameLine(l, x)); return m.length === 1 ? m[0] : x; }
const normalizeBU = bu => String(bu || '').trim().toUpperCase().replace(/^G([1-4])$/, 'NYG$1');
const audsOf = l => AUDS.filter(a => {
  if (a.line) return sameLine(a.line, l) || (sameLine(a.line, rawLine(l)) && LINES.filter(x => sameLine(rawLine(x), a.line)).length === 1);
  return !!a.bu && normalizeBU(a.bu) === normalizeBU(buOf(l));
});
const audInfo = (l, name) => audsOf(l).find(a => a.name === name) || AUDS.find(a => a.name === name) || null;
const lineMeta = l => { const i = LINFO[l] || {}; return { so: i.so || '', product: i.product || '', style: i.style || '', facil: i.facil || '' }; };

 
const AUDIT_TYPE = 'Self';    
const OK_TYPE = t => t === 'Self' || t === 'Master';
const S = { touched: new Set(), scores: Array(ITEMS.length).fill(0), notes: {}, photos: {}, type: AUDIT_TYPE };
const CAM_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/></svg>';
const KF = ['effT','effA','qT','qA','ptpT','ptpA','h1','ms','hc'];
const kVals = () => Object.fromEntries(KF.map(f=>[f, $('#k-'+f).value.trim()]));
const f2 = n => I18N.formatNumber(Math.round(n*100)/100, {minimumFractionDigits:2, maximumFractionDigits:2, useGrouping:false});

function renderChecklist(){
  let h = `<table class="ck"><colgroup><col class="cw"><col class="cc"><col class="cn"><col class="ct"><col><col class="cr"><col class="cg"><col class="cf"></colgroup><thead><tr><th class="big" colspan="5">${esc(I18N.t('assessment.ui.checklistTitle'))}</th><th class="big">${esc(I18N.t('assessment.ui.findings'))}</th><th>${esc(I18N.t('assessment.ui.score'))}</th><th>${esc(I18N.t('assessment.ui.fullMarks'))}</th></tr></thead>`;
  CATS.forEach(c => {
    const nt = c.topics.length;
    h += `<tbody id="cg-${c.key}" style="--sc:${c.color}">` + c.topics.map(([no,t0,sub0,subs0], j) => {
      const tp = TOPIC[no], [t,sub,subs] = tTopic(no,t0,sub0,subs0);
      return `<tr id="tp-${no}">${j===0?`<td class="w" rowspan="${nt}">${c.w}%</td><td class="cat" rowspan="${nt}" id="cat-${c.key}"><span class="wm">${c.w}%</span><b>${esc(tCat(c)[0])}</b><span class="en">${esc(tCat(c)[1])}</span><span class="pts" id="pts-${c.key}">0 / ${c.max}</span><button type="button" data-all="${c.key}">${esc(I18N.t('assessment.ui.passAll'))}</button></td>`:''}<td class="tno">${j+1}</td><td class="tt"><b>${esc(t)}</b><small>${esc(sub)}</small><span class="tsc" id="tsc-${no}">0/${tp.points}</span></td><td class="subs">${
        subs.map((s,k)=>`<button type="button" class="ci" id="it-${tp.first+k}" data-i="${tp.first+k}" aria-pressed="false"><span class="box">✓</span><span>${esc(s)}</span></button>`).join('')
      }</td><td class="rm"><textarea data-note="${no}" aria-label="${esc(I18N.t('assessment.ui.note', {code:tp.code}))}"></textarea><div class="cam"><button type="button" data-cam="${no}" aria-label="${esc(I18N.t('assessment.ui.takePhoto'))}">${CAM_SVG}</button></div></td><td class="got" id="got-${no}"></td><td class="full2">${tp.points}</td></tr>`;
    }).join('') + `</tbody>`;
  });
  h += `</table><input type="file" id="cam-in" accept="${IMG_ACCEPT}" capture="environment" hidden><input type="file" id="lib-in" accept="${IMG_ACCEPT}" multiple hidden>`;
  $('#checklist').innerHTML = h;
  $('#catnav').innerHTML = CATS.map(c=>`<a href="#assess" data-jump="${c.key}" id="nav-${c.key}" data-n="${c.topics.length}" style="--sc:${c.color}">${esc(c.key)}<span>0/${c.topics.length}</span></a>`).join('');
}

function setScore(i, v){
  S.scores[i] = v ? 1 : 0;
  $('#it-'+i).setAttribute('aria-pressed', String(!!v));
}
 
const MAX_PHOTOS = 5;
 
const IMG_ACCEPT = 'image/' + '*';
const phList = v => Array.isArray(v) ? v.filter(Boolean) : (v ? [v] : []);
function setPhoto(no, data){
  const list = phList(data);
  if (list.length) S.photos[no] = list; else delete S.photos[no];
  PH_REV++;
  const b = document.querySelector(`[data-cam="${no}"]`); if (!b) return;
  b.classList.toggle('has', !!list.length);
  b.style.backgroundImage = list.length ? cssImageUrl(list[list.length-1]) : '';
  if (list.length > 1) b.dataset.n = list.length; else b.removeAttribute('data-n');
  b.setAttribute('aria-label', list.length
    ? I18N.t('assessment.ui.photo', {code:TOPIC[no].code})
    : I18N.t('assessment.ui.takePhoto'));
}
const addPhoto = (no, d) => setPhoto(no, [...phList(S.photos[no]), d].slice(0, MAX_PHOTOS));
function shrink(file){
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 1280/Math.max(img.width, img.height)); const cv = document.createElement('canvas'); cv.width = Math.round(img.width*k); cv.height = Math.round(img.height*k); cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height); URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', .72)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej('เปิดรูปไม่ได้'); };
    img.src = url;
  });
}
 
function photoModal(no){
  document.querySelectorAll('.scrim.pgw').forEach(x => x.remove());
  const list = phList(S.photos[no]);
  const el = document.createElement('div'); el.className = 'scrim pgw';
  const [topicTitle, topicSubtitle] = tTopic(TOPIC[no].no, TOPIC[no].t, TOPIC[no].sub, ITEMS.slice(TOPIC[no].first, TOPIC[no].first + TOPIC[no].n).map(item=>item.t));
  const photoTitle = I18N.t('assessment.ui.photoTitle', {code:TOPIC[no].code, count:list.length, max:MAX_PHOTOS});
  el.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(I18N.t('assessment.ui.photo', {code:TOPIC[no].code}))}" style="width:min(100%,640px)"><h3>${esc(photoTitle)}</h3><div class="sub" style="margin:0">${esc(topicTitle)} · ${esc(topicSubtitle)}</div>
    <div class="pgal">${list.map((d, k) => `<figure><img src="${esc(photoSrc(d, 600))}" alt="${esc(I18N.t('assessment.ui.photoAlt', {number:k+1}))}" data-z="${k}"><button type="button" data-del="${k}" aria-label="${esc(I18N.t('assessment.ui.deletePhoto'))} ${k+1}">×</button></figure>`).join('')}${list.length < MAX_PHOTOS ? `<button type="button" class="add" data-a="new"><span><b>+</b>${esc(I18N.t('assessment.ui.addPhoto'))}</span></button>` : ''}</div>
    <div id="pg-z"></div>
    <div class="ctl" style="justify-content:flex-end"><button class="btn pri" data-a="close">${esc(I18N.t('assessment.ui.done'))}</button></div></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', e => {
    const z = e.target.closest('[data-z]'); if (z) { el.querySelector('#pg-z').innerHTML = `<img class="pzoom" src="${esc(photoSrc(list[+z.dataset.z], 1200))}" alt="">`; return; }
    const d = e.target.closest('[data-del]'); if (d) { const k = +d.dataset.del; if (!window.confirm(I18N.t('assessment.ui.deletePhotoConfirm', {number:k+1}))) return; const nl = list.filter((_, i) => i !== k); setPhoto(no, nl); updateTotals(); el.remove(); if (nl.length) photoModal(no); return; }
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a && e.target !== el) return; el.remove(); if (a === 'new') pickPhoto(no);
  });
}
let camFor = null;
/* Android: input ที่มี multiple จะเปิดคลังรูปเสมอ → แยกปุ่ม "ถ่ายรูป" (เปิดกล้องตรง) กับ "เลือกจากคลังภาพ" */
function pickPhoto(no){
  camFor = no; document.querySelectorAll('.scrim.pk').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'scrim pk';
  el.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(I18N.t('assessment.ui.addPhoto'))}" style="width:min(100%,380px)"><h3>${esc(I18N.t('assessment.ui.photo', {code:TOPIC[no].code}))}</h3>
    <div class="pk-b"><button type="button" class="btn pri" data-k="cam">📷 ${esc(I18N.t('assessment.ui.takePhoto'))}</button><button type="button" class="btn" data-k="lib">🖼️ ${esc(I18N.t('assessment.ui.chooseFromLibrary'))}</button><button type="button" class="btn" data-k="x">${esc(I18N.t('assessment.ui.cancel'))}</button></div></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k && e.target !== el) return; el.remove();
    if (k === 'cam' || k === 'lib') { const inp = $(k === 'cam' ? '#cam-in' : '#lib-in'); inp.value = ''; inp.click(); } });
}

function calc(){
  const cats = {}; CATS.forEach(c=>cats[c.key]=0); let proc = 0;
  TOPICS.forEach(tp => { const s = topicScore(tp, S.scores); if (s != null) { cats[tp.cat] += s; proc += s; } });
  const procPct = proc/PROC_MAX*100, k = kVals(), total = totalOf(k, procPct);
  return {cats, proc, procPct, k, total, grade: level(total)};
}
function hitCell(id, v){ const el = $(id); el.textContent = v == null ? '' : f1(v)+'%'; el.style.color = v == null ? '' : col(v); }
const touched = tp => S.touched.has(tp.no) || S.scores.slice(tp.first, tp.first+tp.n).some(v=>v===1) || !!(S.notes[tp.no] && S.notes[tp.no].trim());
function updateTotals(){
  { const m = parseFloat($('#k-ms').value), h = parseFloat($('#k-hc').value); $('#k-mspct').textContent = h > 0 && !isNaN(m) ? `= ${f1(m / h * 100)}%` : '–'; }
  const r = calc(); let ans = 0;
  TOPICS.forEach(tp => { const tch = touched(tp); for (let k=0;k<tp.n;k++){ const i = tp.first+k, b = $('#it-'+i), x = tch && S.scores[i] !== 1; b.classList.toggle('x', x); b.querySelector('.box').textContent = x ? '✗' : '✓'; }
    const s = topicScore(tp, S.scores) || 0, txt = (Number.isInteger(s) ? s : f2(s)), cl = s === tp.points ? ' full' : s === 0 ? ' zero' : ' part';
    const el = $('#tsc-'+tp.no); el.textContent = txt + '/' + tp.points; el.className = 'tsc' + cl;
    const g = $('#got-'+tp.no); g.textContent = touched(tp) ? txt : ''; g.className = 'got' + (touched(tp) ? cl : ''); });
  CATS.forEach(c => {
    const a = c.topics.filter(([no]) => touched(TOPIC[no])).length; ans += a;
    $('#pts-'+c.key).textContent = `${f2(r.cats[c.key])} / ${c.max}`;
    const n = $('#nav-'+c.key); n.querySelector('span').textContent = `${a}/${n.dataset.n}`; n.classList.toggle('done', a === +n.dataset.n);
  });
  const hs = [['eff',hitOf(r.k.effT, r.k.effA),W_EFF],['q',hitOf(r.k.qT, r.k.qA),W_Q],['ptp',hitOf(r.k.ptpT, r.k.ptpA),W_PTP],['proc',r.procPct,W_PROC]];
  hs.forEach(([id,v,w]) => { hitCell('#h-'+id, v); $('#w-'+id).textContent = v == null ? '' : f1(v*w/100); });
  $('#k-proc').textContent = f2(r.proc);
  $('#k-total').textContent = f1(r.total)+'%'; $('#k-total').style.color = col(r.total);
  $('#k-grade').innerHTML = `<span class="lvl lvl-${r.grade}">${gLab(r.grade)}</span>`;
  $('#b-pct').textContent = f1(r.total)+'%'; $('#b-pct').style.color = col(r.total);
  $('#b-grade').innerHTML = `<span class="lvl lvl-${r.grade}">${gLab(r.grade)}</span>`;
  $('#b-ans').textContent = `${I18N.t('assessment.ui.answered',{a:ans,n:TOPICS.length})} · Process Audit ${f1(r.procPct)}/100 · ${f2(r.proc)}/${PROC_MAX}`;
  $('#b-prog').style.width = (ans/TOPICS.length*100)+'%';
  $('#as-line').textContent = $('#f-line').value ? lineLab($('#f-line').value) + ($('#f-leader').value ? ' · ' + $('#f-leader').value : '') : '';
  $('#s-proc').textContent = `${f2(r.proc)} / ${PROC_MAX}`; $('#s-total').textContent = f1(r.total)+'%'; $('#s-grade').textContent = gLab(r.grade);
  draftSave();
}
/* =================== แบบร่างแยกตามคน (ไลน์ + วันที่ + ชื่อ auditor) ===================
   หลายคนใช้มือถือเครื่องเดียวกันได้: สลับชื่อ = สลับไปแบบร่างของคนนั้น ไม่ทับ / ไม่ล้างของคนอื่น */
const DRAFTS_KEY = 'nise-v2-drafts', PH_MEM = {};
let CUR_DK = '', PH_REV = 0, PH_SAVED = {};
/* รูปของแบบร่างเก็บใน IndexedDB ของเบราว์เซอร์ (จุได้มาก) → รีเฟรช / ปิดแอปแล้วรูปไม่หาย */
const PHDB = (() => {
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    try { const r = indexedDB.open('nise-draft-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }
    catch(e) { rej(e); }
  }));
  const tx = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction('p', mode), st = t.objectStore('p'), q = fn(st); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
  return {
    get: k => tx('readonly', st => st.get(k)).catch(() => null),
    put: (k, v) => tx('readwrite', st => st.put(v, k)).catch(() => null),
    del: k => tx('readwrite', st => st.delete(k)).catch(() => null),
    keys: () => tx('readonly', st => st.getAllKeys()).catch(() => [])
  };
})();
const dkey = () => { const l = $('#f-line').value, d = $('#f-date').value, a = $('#f-auditor').value.trim(); return l && d && a ? [d, l, a.toLowerCase()].join('|') : ''; };
const formHas = () => S.scores.some(v => v === 1) || S.touched.size > 0 || Object.values(S.notes).some(v => v && v.trim()) || Object.keys(S.photos).length > 0;
function auditSubmissionId(){
  if (!CUR_DK) throw new Error('ไม่พบแบบร่างในเครื่อง กรุณาเลือกไลน์และผู้ประเมินใหม่');
  const all = store.get(DRAFTS_KEY, {});
  const draft = all[CUR_DK] || {
    touched:[...S.touched],
    scores:S.scores,
    notes:S.notes,
    style:$('#f-style').value,
    line:$('#f-line').value,
    date:$('#f-date').value,
    auditor:$('#f-auditor').value.trim(),
    ts:Date.now()
  };
  if (draft.submissionId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(draft.submissionId)) {
    throw new Error('รหัสบันทึกของแบบร่างนี้ไม่ถูกต้อง กรุณาสร้างแบบประเมินใหม่');
  }
  if (!draft.submissionId) {
    const crypto = window.crypto;
    if (!crypto || typeof crypto.randomUUID !== 'function') {
      throw new Error('เบราว์เซอร์นี้ไม่รองรับการสร้างรหัสบันทึกที่ปลอดภัย');
    }
    draft.submissionId = crypto.randomUUID();
  }
  all[CUR_DK] = draft;
  store.set(DRAFTS_KEY, all);
  if (store.get(DRAFTS_KEY, {})[CUR_DK]?.submissionId !== draft.submissionId) {
    throw new Error('บันทึกรหัสสำหรับลองส่งซ้ำในเครื่องไม่สำเร็จ กรุณาตรวจพื้นที่จัดเก็บของเบราว์เซอร์');
  }
  return draft.submissionId;
}

function draftSave(){
  const k = dkey(); if (!k || k !== CUR_DK) return;
  const all = store.get(DRAFTS_KEY, {}), now = Date.now();
  Object.keys(all).forEach(x => { if (now - (all[x].ts || 0) > 3*864e5) delete all[x]; });   /* เก็บไว้ 3 วัน */
  if (formHas()) all[k] = {...(all[k] || {}), touched:[...S.touched], scores:S.scores, notes:S.notes, style:$('#f-style').value, line:$('#f-line').value, date:$('#f-date').value, auditor:$('#f-auditor').value.trim(), ts:now };
  else delete all[k];
  store.set(DRAFTS_KEY, all); store.set('nise-v2-last', k);
  PH_MEM[k] = {...S.photos};
  if (PH_SAVED[k] !== PH_REV) {   /* บันทึกรูปลงเครื่องเฉพาะเมื่อรูปเปลี่ยน */
    PH_SAVED[k] = PH_REV;
    if (Object.keys(S.photos).length && all[k]) PHDB.put(k, {...S.photos}); else PHDB.del(k);
  }
}
function draftDrop(k){ if (!k) return; const all = store.get(DRAFTS_KEY, {}); delete all[k]; store.set(DRAFTS_KEY, all); delete PH_MEM[k]; PHDB.del(k); }
/* ลบรูปของแบบร่างที่ไม่มีแล้ว (บันทึกไปแล้ว / เกิน 3 วัน) */
async function phPrune(){ const all = store.get(DRAFTS_KEY, {}); (await PHDB.keys() || []).forEach(k => { if (!all[k]) PHDB.del(k); }); }
function clearForm(){
  ITEMS.forEach((_,i)=>setScore(i,0)); S.notes = {}; S.confirm = false; S.touched = new Set();
  Object.keys(S.photos).forEach(no=>setPhoto(no,null));
  document.querySelectorAll('[data-note]').forEach(x=>x.value='');
  $('#b-msg').textContent = '';
}
function draftLoad(k){
  clearForm();
  const d = store.get(DRAFTS_KEY, {})[k];
  if (d && d.scores && d.scores.length === ITEMS.length) {
    d.scores.forEach((v,i)=>setScore(i, v===1 ? 1 : 0)); S.touched = new Set(d.touched || []);
    S.notes = {...(d.notes || {})}; Object.entries(S.notes).forEach(([n,v])=>{ const inp = document.querySelector(`[data-note="${n}"]`); if (inp) inp.value = v; });
  }
  CUR_DK = k; PH_SAVED[k] = PH_REV;   /* กันไม่ให้ลบรูปในเครื่องก่อนดึงขึ้นมาเสร็จ */
  if (PH_MEM[k]) { Object.entries(PH_MEM[k]).forEach(([no,v]) => setPhoto(+no, v)); PH_SAVED[k] = PH_REV; }
  else if (d) PHDB.get(k).then(ph => {   /* หลังรีเฟรช: ดึงรูปจากเครื่อง */
    if (!ph || CUR_DK !== k) return;
    Object.entries(ph).forEach(([no,v]) => setPhoto(+no, v)); PH_MEM[k] = {...S.photos}; PH_SAVED[k] = PH_REV; updateTotals();
  });
  return !!d;
}
/* เรียกทุกครั้งที่ไลน์ / วันที่ / ชื่อ เปลี่ยน */
function draftSwitch(){
  const k = dkey();
  if (k === CUR_DK) { updateTotals(); return; }
  if (!k) { if (CUR_DK) clearForm(); CUR_DK = ''; updateTotals(); return; }
  const saved = store.get(DRAFTS_KEY, {})[k];
  if (!CUR_DK && !saved && formHas()) { CUR_DK = k; updateTotals(); return; }   /* ติ๊กไว้ก่อนเลือกชื่อ → ใช้เป็นของคนนี้ */
  if (draftLoad(k)) toast(I18N.t('common.draftRestored', {auditor:$('#f-auditor').value.trim(), line:$('#f-line').value}));
  updateTotals();
}
function resetScores(){
  clearForm();
  ['effA','qA','ptpA'].forEach(f=>$('#k-'+f).value='');
  $('#b-msg').textContent = ''; updateTotals(); window.scrollTo({top:0,behavior:'smooth'});
}
/* =================== ตรวจร่วมกัน (หลายมือถือ · ไลน์เดียวกัน) ===================
   ทุกเครื่องที่เปิดไลน์ + วันที่เดียวกัน ใช้แบบร่างกลางชุดเดียว (ชีต Drafts)
   ติ๊ก / หมายเหตุ / รูป / Actual ส่งขึ้นทันที และดึงของเพื่อนทุก 4 วินาที · คนไหนกดบันทึกก็ได้ (บันทึกครั้งเดียวต่อรอบ) */
const SYNC = { key:'', rev:0, d:null, timer:null, sendT:null, busy:false, err:'', seenSaved:'', at:0, pend:{s:{}, t:new Set(), n:{}, p:{}, k:{}, clear:false, touch:false} };
const MCOL = ['#1A4593','#B5531C','#2E7D4E','#5A3EA0','#127A86','#9A6A00','#7A4A26','#C62828'];
const mColor = name => { let h = 0; for (const ch of String(name)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return MCOL[h % MCOL.length]; };
const meName = () => $('#f-auditor').value.trim();
const COLLAB = false;   /* workshop: ต่างคนต่างตรวจ (ปิดโหมดตรวจร่วมกัน) */
const syncKeyNow = () => { if (!COLLAB) return ''; const l = $('#f-line').value, d = $('#f-date').value; return l && d ? d + '|' + l : ''; };
const pendEmpty = () => { const p = SYNC.pend; return !p.clear && !p.touch && !p.t.size && ![p.s,p.n,p.p,p.k].some(o => Object.keys(o).length); };
function syncCanEdit(){
  if (!SYNC.key || meName()) return true;
  toast('กรอกชื่อผู้ประเมินก่อน เพื่อให้ทีมเห็นว่าใครตรวจข้อไหน', { assertive: true });
  const f = $('#f-auditor'); f.focus(); f.scrollIntoView({block:'center', behavior:'smooth'});
  return false;
}
function syncQueue(pt, delay = 350){
  if (!SYNC.key) return;
  const p = SYNC.pend;
  if (pt.clear) { p.clear = true; p.s = {}; p.t = new Set(); p.n = {}; p.p = {}; p.k = {}; }
  Object.assign(p.s, pt.s || {}); (pt.t || []).forEach(x => p.t.add(+x)); Object.assign(p.n, pt.n || {}); Object.assign(p.p, pt.p || {}); Object.assign(p.k, pt.k || {});
  p.touch = true;
  clearTimeout(SYNC.sendT); SYNC.sendT = setTimeout(syncSend, delay);
}
async function syncSend(){
  if (!SYNC.key || pendEmpty()) return;
  if (SYNC.busy) { clearTimeout(SYNC.sendT); SYNC.sendT = setTimeout(syncSend, 300); return; }
  const p = SYNC.pend, key = SYNC.key;
  const pt = { s:p.s, t:[...p.t], n:p.n, p:p.p, k:p.k }; if (p.clear) pt.clear = true;
  SYNC.pend = { s:{}, t:new Set(), n:{}, p:{}, k:{}, clear:false, touch:false };
  SYNC.inflight = pt; SYNC.busy = true;
  try { const r = await call('draftPatch', key, pt, meName()); SYNC.err = ''; SYNC.inflight = null; syncApply(r); }
  catch(e) {   /* ส่งไม่สำเร็จ → คืนเข้าคิว แล้วลองใหม่ */
    SYNC.inflight = null; const q = SYNC.pend;
    if (pt.clear) q.clear = true; q.s = {...pt.s, ...q.s}; pt.t.forEach(x=>q.t.add(x)); q.n = {...pt.n, ...q.n}; q.p = {...pt.p, ...q.p}; q.k = {...pt.k, ...q.k}; q.touch = true;
    SYNC.err = I18N.t('assessment.ui.syncFailed'); renderTeam(); clearTimeout(SYNC.sendT); SYNC.sendT = setTimeout(syncSend, 4000);
  }
  finally { SYNC.busy = false; }
}
async function syncFlush(){ clearTimeout(SYNC.sendT); for (let n = 0; n < 40 && (SYNC.busy || !pendEmpty()); n++) { if (!SYNC.busy) await syncSend(); else await new Promise(r=>setTimeout(r,150)); } }
async function syncPoll(){
  if (!SYNC.key || SYNC.busy || !pendEmpty() || document.hidden || PAGE !== 'assess') return;
  const key = SYNC.key; SYNC.busy = true;
  try { const r = await call('draftGet', key, SYNC.rev); SYNC.err = ''; if (!r.same) syncApply(r); else { SYNC.at = Date.now(); renderTeam(); } }
  catch(e) { SYNC.err = I18N.t('assessment.ui.syncOffline'); renderTeam(); }
  finally { SYNC.busy = false; }
}
function syncStart(){
  const k = syncKeyNow();
  if (k !== SYNC.key) {
    SYNC.key = k; SYNC.rev = 0; SYNC.d = null; SYNC.first = true;
    SYNC.pend = { s:{}, t:new Set(), n:{}, p:{}, k:{}, clear:false, touch:false };
    document.querySelectorAll('.ci[data-by]').forEach(b => b.removeAttribute('data-by'));
  }
  if (!SYNC.timer) SYNC.timer = setInterval(syncPoll, 4000);
  renderTeam(); syncPoll();
}
function syncStop(){ clearInterval(SYNC.timer); SYNC.timer = null; }
/* ใช้แบบร่างจากเซิร์ฟเวอร์ (ยกเว้นช่องที่เครื่องนี้แก้แล้วยังไม่ได้ส่ง) */
function syncApply(r){
  if (!r || r.key !== SYNC.key || !r.d) return;
  const d = r.d, p = SYNC.pend, inf = SYNC.inflight || {s:{}, t:[], n:{}, p:{}, k:{}};
  SYNC.rev = r.rev; SYNC.d = d; SYNC.at = Date.now();
  if (d.status === 'saved') {
    if (d.savedAt && d.savedAt !== SYNC.seenSaved) {
      SYNC.seenSaved = d.savedAt;
      if (SYNC.first) { /* เปิดเข้ามาหลังทีมบันทึกไปแล้ว */ toast(`${$('#f-line').value} บันทึกผลไปแล้วโดย ${d.savedBy} (${String(d.savedAt).slice(11,16)}) · ติ๊กใหม่ = เริ่มรอบตรวจใหม่`); }
      else if (d.savedBy !== meName()) { resetScores(); savedByOther(d); }
    }
    SYNC.first = false; renderTeam(); return;
  }
  /* ครั้งแรกที่เข้าแบบร่างนี้: ถ้าในเครื่องมีของที่ทำไว้แต่บนเซิร์ฟเวอร์ยังว่าง → ส่งขึ้นให้ทีม */
  if (SYNC.first) {
    SYNC.first = false;
    const empty = !Object.keys(d.s).length && !Object.keys(d.n).length;
    const mine = S.scores.some(v=>v===1) || S.touched.size || Object.values(S.notes).some(v=>v && v.trim());
    if (empty && mine && meName()) {
      const pt = {s:{}, t:[...S.touched], n:{...S.notes}, p:{}, k:kVals()};
      S.scores.forEach((v,i) => { if (v === 1 || S.touched.has(ITEMS[i].topic)) pt.s[i] = v; });
      Object.entries(S.photos).forEach(([no,v]) => pt.p[no] = v);
      syncQueue(pt, 50); renderTeam(); return;
    }
  }
  const me = meName();
  ITEMS.forEach((it, i) => {
    if (i in p.s || i in inf.s) return;
    const x = d.s[i], v = x ? x[0] : 0;
    if (S.scores[i] !== v) setScore(i, v);
    const btn = $('#it-'+i);
    if (x && x[1] !== me && v === 1) { btn.dataset.by = x[1]; btn.style.setProperty('--mc', mColor(x[1])); } else btn.removeAttribute('data-by');
  });
  const tset = new Set(Object.keys(d.t).map(Number)); p.t.forEach(x=>tset.add(x)); (inf.t||[]).forEach(x=>tset.add(+x));
  Object.keys(d.s).forEach(i => tset.add(ITEMS[i].topic));
  S.touched = tset;
  const ae = document.activeElement;
  TOPICS.forEach(tp => {
    const no = tp.no;
    if (!(no in p.n) && !(no in inf.n)) {
      const v = d.n[no] ? d.n[no][0] : '', inp = document.querySelector(`[data-note="${no}"]`);
      if (inp && inp !== ae && inp.value !== v) { inp.value = v; S.notes[no] = v; }
    }
    if (!(no in p.p) && !(no in inf.p)) {
      const u = d.p[no] ? d.p[no][0] : null;
      if ((S.photos[no] || null) !== u) setPhoto(no, u);
    }
  });
  KF.forEach(f => { if (f in p.k || f in inf.k || !d.k[f]) return; const inp = $('#k-'+f); if (inp !== ae && inp.value !== d.k[f][0]) inp.value = d.k[f][0]; });
  updateTotals(); renderTeam();
}
/* คนในทีม: ชื่อ + จำนวนเกณฑ์ที่ติ๊กผ่าน + สถานะออนไลน์ (เห็นภายใน 2 นาที) */
function syncTeam(){
  const d = SYNC.d; if (!d || !d.who) return [];
  const cnt = {}; Object.values(d.s || {}).forEach(x => { cnt[x[1]] = (cnt[x[1]]||0) + 1; });
  return Object.entries(d.who).map(([name, ts]) => ({ name, n: cnt[name] || 0, live: Date.now() - ts < 120000 })).sort((a,b)=>b.n-a.n);
}
function renderTeam(){
  const el = $('#team'); if (!el) return;
  if (!SYNC.key) { el.hidden = true; return; }
  const team = syncTeam(), me = meName();
  el.hidden = false;
  el.innerHTML = (team.length ? team.map(m => `<span class="mem ${m.live?'':'idle'}" style="--mc:${mColor(m.name)}" title="${esc(I18N.t('assessment.ui.teamMemberTitle', { name: m.name, count: m.n }))}"><i>${esc(m.name.slice(0,1))}</i>${esc(m.name)}${m.name===me?` <small>${esc(I18N.t('assessment.ui.me'))}</small>`:''} <small>${m.n}</small></span>`).join('') : `<span class="sy">${esc(I18N.t('assessment.ui.teamHint'))}</span>`)
    + `<span class="sy ${SYNC.err?'err':''}">${SYNC.err ? esc(SYNC.err) : SYNC.inflight || !pendEmpty() ? esc(I18N.t('assessment.ui.syncing')) : SYNC.at ? esc(I18N.t('assessment.ui.synced')) : ''}</span>`;
}
function savedByOther(d){
  const el = document.createElement('div'); el.className = 'scrim';
  el.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><h3>${esc(I18N.t('assessment.ui.savedByOtherTitle', { line: $('#f-line').value }))}</h3><div class="sub">${esc(I18N.t('assessment.ui.savedByOtherMessage', { auditor: d.savedBy, time: String(d.savedAt).slice(11,16) }))}</div><div class="ctl" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-a="daily">${esc(I18N.t('assessment.ui.todayReport'))}</button><button class="btn pri" data-a="home">${esc(I18N.t('assessment.ui.lineSelection'))}</button></div></div>`;
  document.body.appendChild(el);
  clearCache();
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a && e.target !== el) return; el.remove(); if (a === 'daily') { $('#d-date').value = $('#f-date').value; go('daily'); } else if (a) go('home'); });
}

/* Target ค่าเริ่มต้น (workshop): Eff 70% ทุกไลน์ · Quality 98% · ถ้าชีต Lines มี Target_Eff ของไลน์นั้นจะใช้ค่าในชีตแทน */
const DEF_TARGET = { eff: 70, q: 98 };
function fillLeader(){
  const l = $('#f-line').value;
  $('#f-leader').value = (l && LINFO[l]?.leader) || '';
  if (!l) return;
  if ($('#k-h1').dataset.l !== l) { ['h1','ms','hc'].forEach(f => $('#k-'+f).value = ''); $('#k-h1').dataset.l = l; }
  if (!$('#k-qT').value) $('#k-qT').value = DEF_TARGET.q;
  fillAuditors(); showLineKPI(); fillLineHM();
}
/* Auditor identity comes from the authenticated account and must match the line roster. */
function fillAuditors(){
  const l = $('#f-line').value, sel = $('#f-aud-sel'), inp = $('#f-auditor'), list = l && isLineConfigured(l) ? audsOf(l) : [];
  sel.innerHTML = `<option value="">${esc(I18N.t('assessment.ui.pickAuditor'))}</option>` + list.map(a => `<option value="${esc(a.name)}">${esc(a.name)}</option>`).join('');
  sel.disabled = true;
  const name = AUDITOR_SESSION?.auditor?.name || '';
  if (name && list.some(a => a.name === name)) { sel.value = name; inp.value = name; }
  else { sel.value = ''; inp.value = ''; }
}

function bindAssess(){
  $('#checklist').addEventListener('click', e => {
    const b = e.target.closest('button[data-i]');
    if (b) { if (!syncCanEdit()) return; const i = +b.dataset.i; S.touched.add(ITEMS[i].topic); setScore(i, S.scores[i] ? 0 : 1); S.confirm = false; syncQueue({s:{[i]:S.scores[i]}, t:[ITEMS[i].topic]}); updateTotals(); return; }
    const cam = e.target.closest('button[data-cam]');
    if (cam) { const no = +cam.dataset.cam; if (!S.photos[no] && !syncCanEdit()) return; S.photos[no] ? photoModal(no) : pickPhoto(no); return; }
    const all = e.target.closest('button[data-all]');
    if (all) { if (!syncCanEdit()) return; const pt = {s:{}, t:[]}; CAT[all.dataset.all].topics.forEach(([no]) => { const tp = TOPIC[no]; S.touched.add(no); pt.t.push(no); for (let k=0;k<tp.n;k++) { setScore(tp.first+k, 1); pt.s[tp.first+k] = 1; } }); syncQueue(pt); updateTotals(); }
  });
  $('#checklist').addEventListener('change', async e => {
    if ((e.target.id === 'cam-in' || e.target.id === 'lib-in') && e.target.files.length && camFor) {
      const no = camFor, files = [...e.target.files], room = MAX_PHOTOS - phList(S.photos[no]).length;
      if (files.length > room) toast(I18N.t('assessment.ui.maxPhotosReached', {max:MAX_PHOTOS}));
      try { for (const f of files.slice(0, Math.max(0, room))) addPhoto(no, await shrink(f)); } catch(err) { toast(String(err) === 'เปิดรูปไม่ได้' ? I18N.t('assessment.ui.imageOpenFailed') : err, { assertive: true }); }
      updateTotals();   /* เก็บรูปลงแบบร่างทันที */
      if (phList(S.photos[no]).length > 1) photoModal(no);
    }
  });
  $('#checklist').addEventListener('input', e => { const n = e.target.dataset.note; if (n) { if (e.target.value.trim()) e.target.classList.remove('need'); S.notes[n] = e.target.value; const pt = {n:{[n]:e.target.value}}; if (e.target.value.trim()) { S.touched.add(+n); pt.t = [+n]; } S.confirm = false; syncQueue(pt, 900); updateTotals(); } });
  $('#catnav').addEventListener('click', e => { const a = e.target.closest('[data-jump]'); if (a) { e.preventDefault(); $('#tp-'+CAT[a.dataset.jump].topics[0][0]).scrollIntoView({behavior:'smooth',block:'start'}); } });
  $('#f-line').addEventListener('change', () => { fillLeader(); draftSwitch(); syncStart(); });
  ['f-date','f-style','f-leader'].forEach(id => $('#'+id).addEventListener('input', updateTotals));
  $('#f-date').addEventListener('change', () => { draftSwitch(); syncStart(); });
  KF.forEach(f => $('#k-'+f).addEventListener('input', () => { syncQueue({k:{[f]:$('#k-'+f).value.trim()}}, 900); updateTotals(); }));
  $('#b-reset').addEventListener('click', () => {
    if (SYNC.key && SYNC.d && Object.keys(SYNC.d.s || {}).length) { if (!window.confirm(I18N.t('assessment.ui.clearTeamScoresConfirm', {line:$('#f-line').value}))) return; resetScores(); syncQueue({clear:true}); return; }
    resetScores();
  });
  $('#b-save').addEventListener('click', submit);
  $('#auditor-signout').addEventListener('click', async () => {
    try {
      await window.NiseSupabase.signOut();
      AUDITOR_SESSION = null;
      setAuditor('');
      updateAuditorSessionUI();
      go('home');
      toast(MT('auditorAuth.signOutSucceeded'));
    } catch (error) {
      toast(`${MT('auditorAuth.signInFailed')}: ${error.message || error}`, { assertive: true });
    }
  });
}

async function submit(){
  const msg = $('#b-msg'); msg.textContent = '';
  const line = $('#f-line').value, date = $('#f-date').value, auditor = $('#f-auditor').value.trim();
  if (!date || !line || !auditor) { msg.textContent = !auditor ? I18N.t('assessment.ui.needAuditorFirst') : I18N.t('assessment.ui.requiredFields'); window.scrollTo({top:0,behavior:'smooth'}); return; }
  const empty = TOPICS.filter(tp => !touched(tp));
  if (empty.length && !S.confirm) { S.confirm = true; msg.textContent = I18N.t('assessment.ui.unscoredWarning', {count:empty.length, codes:empty.slice(0,6).map(t=>t.code).join(', ')+(empty.length>6?' …':'')}); $('#tp-'+empty[0].no).scrollIntoView({behavior:'smooth',block:'center'}); return; }
  /* ข้อที่ไม่ผ่าน (Finding) ต้องมีเหตุผลหรือรูปอย่างใดอย่างหนึ่ง */
  document.querySelectorAll('textarea.need').forEach(x => x.classList.remove('need'));
  const noEv = TOPICS.filter(tp => touched(tp) && S.scores.slice(tp.first, tp.first + tp.n).some(v => v !== 1) && !(S.notes[tp.no] && S.notes[tp.no].trim()) && !phList(S.photos[tp.no]).length);
  if (noEv.length) {
    noEv.forEach(tp => { const t = document.querySelector(`[data-note="${tp.no}"]`); if (t) t.classList.add('need'); });
    msg.textContent = I18N.t('assessment.ui.unpassedNeedEvidence', {count:noEv.length, codes:noEv.slice(0,6).map(t=>t.code).join(', ')+(noEv.length>6?' …':'')});
    const f = document.querySelector(`[data-note="${noEv[0].no}"]`); if (f) { f.scrollIntoView({behavior:'smooth', block:'center'}); setTimeout(() => f.focus({preventScroll:true}), 400); }
    return;
  }
  const r = calc();
  if (false && kpiMissing(r.k) && !canEditKPI(date)) { msg.textContent = `วันที่ ${dTH(date)} เลยเวลากรอก Actual แล้ว (ถึง 10:00 วันถัดไป) กรอก Target / Actual ให้ครบก่อนบันทึก`; return; }
  const notes = {}; Object.entries(S.notes).forEach(([k,v])=>{ if (v && v.trim()) notes[k]=v.trim(); });
  const photos = {}; Object.entries(S.photos).forEach(([no, v]) => { const l = phList(v); if (l.length) photos[no] = l; });
  const findings = ITEMS.filter(it => S.scores[it.i] === 0).map(it => ({topic:it.topic, item:it.no, cat:it.cat, text:it.t, note:notes[it.topic]||''}));
  const team = syncTeam(), auditors = team.length ? [...new Set([auditor, ...team.map(x=>x.name)])].join(', ') : auditor;
  await syncFlush();
  const payload = { token: ADMIN, draftKey: SYNC.key || '', by: auditor, date, line, type:S.type, auditor: auditors, leader:$('#f-leader').value.trim(), style:$('#f-style').value.trim(), mgr:$('#f-mgr').value.trim(), k:r.k, scores:S.scores.slice(), notes, photos, cats:r.cats, proc:Math.round(r.proc*100)/100, procPct:Math.round(r.procPct*10)/10, total:Math.round(r.total*10)/10, grade:r.grade, findings };
  const lineModel = LINE_MODELS.find(model => lineModelName(model) === line);
  if (!lineModel || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(lineModel.id)) {
    msg.textContent = 'ไม่พบรหัสไลน์ที่ถูกต้องสำหรับบันทึกในระบบ';
    return;
  }
  let sourceId;
  try { sourceId = auditSubmissionId(); }
  catch (error) { msg.textContent = error.message || String(error); return; }
  const writePayload = {
    sourceId,
    assessmentVersionId: ASSESSMENT_VERSION_ID,
    assessmentDate: date,
    lineId: lineModel.id,
    style: payload.style,
    managerSnapshot: payload.mgr,
    kpiValues: payload.k,
    scores: ITEMS.map((item, index) => ({item_id:item.itemId, score:S.scores[index]})),
    notes,
    attachments: Object.entries(photos).flatMap(([topicNo, list]) =>
      list.map((dataUrl, index) => ({topicNo, position:index + 1, dataUrl}))
    )
  };
  const btn = $('#b-save'); btn.disabled = true; const nPh = Object.values(photos).reduce((s, l) => s + l.length, 0); btn.dataset.savingPhotoCount = String(nPh); btn.textContent = nPh ? `${I18N.t('common.saving')} 📷 ${nPh}` : I18N.t('common.saving');
  try {
    const res = await window.NiseSupabase.saveAudit(writePayload);
    SYNC.seenSaved = res && res.ts || 'x';
    draftDrop(CUR_DK);   /* บันทึกแล้ว → ลบแบบร่าง + รูปในเครื่องของคนนี้ */
    clearCache();
    store.set('nise-trm-people', {auditor, mgr:payload.mgr});
    showResult(payload); loadPending();
  } catch (e) { msg.textContent = I18N.t('assessment.ui.saveFailed', {error:e.message || e}); }
  finally { delete btn.dataset.savingPhotoCount; btn.disabled = !AUDITOR_SESSION; btn.textContent = I18N.t('assessment.ui.save'); }
}

function showResult(p){
  const rows = CATS.map(c => { const h = p.cats[c.key]/c.max*100; return `<tr><td>${esc(tCat(c)[0])}</td><td class="n">${fmtInt(c.max)}</td><td class="n">${f2(p.cats[c.key])}</td><td class="n"><span class="cell ${cls(h)}">${fmtInt(Math.round(h))}%</span></td></tr>`; }).join('');
  const kh = [[I18N.t('assessment.ui.efficiencyName'),hitOf(p.k.effT,p.k.effA)],[I18N.t('assessment.ui.qualityName'),hitOf(p.k.qT,p.k.qA)],[I18N.t('assessment.ui.ptpName'),hitOf(p.k.ptpT,p.k.ptpA)],[I18N.t('assessment.ui.processName'),p.procPct]];
  const el = document.createElement('div'); el.className = 'scrim';
  el.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(I18N.t('assessment.ui.resultTitle'))}">
    <h3>${esc(I18N.t('assessment.ui.resultSaved', { line: p.line }))}</h3><div class="sub" style="margin:0">${dTH(p.date)} · ${esc(I18N.t('assessment.ui.selfAssessment'))} · ${esc(p.auditor)}</div>
    <div class="res-big" style="color:${col(p.total)}">${f1(p.total)}% <span class="lvl lvl-${p.grade}" style="font-size:15px;vertical-align:middle">${gLab(p.grade)}</span></div>
    <div class="sub">${kh.map(([n,v])=>`${esc(n)} ${v==null?'–':f1(v)+'%'}`).join(' · ')} · ${esc(I18N.t('assessment.ui.processAudit'))} ${f2(p.proc)}/${PROC_MAX} · ${esc(I18N.t('assessment.ui.findingsCount', { count: p.findings.length }))}</div>${kpiMissing(p.k)?`<div class="warn" style="margin-bottom:10px">${esc(I18N.t('assessment.ui.kpiIncompleteWarning'))}</div>`:''}
    <table><thead><tr><th>${esc(I18N.t('assessment.ui.category'))}</th><th class="n">${esc(I18N.t('assessment.ui.fullMarks'))}</th><th class="n">${esc(I18N.t('assessment.ui.score'))}</th><th class="n">${esc(I18N.t('assessment.ui.hitRate'))}</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="ctl" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-a="daily">${esc(I18N.t('assessment.ui.todayReport'))}</button><button class="btn pri" data-a="next">${esc(I18N.t('assessment.ui.nextLine'))}</button></div></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a && e.target !== el) return;
    el.remove(); resetScores();
    $('#f-line').value = ''; $('#f-leader').value = ''; ['effT','qT','ptpT'].forEach(f=>$('#k-'+f).value=''); updateTotals();
    if (a === 'daily') { $('#d-date').value = p.date; go('daily'); } else go('home');
  });
}

/* ---- รอกรอก Actual (ถึง 10:00 วันถัดไป) ---- */
async function loadPending(){
  const box = $('#pending'); if (!box) return;
  box.innerHTML = ''; return;   /* v7.1: ซ่อนกล่อง "รอกรอก Actual" */
  const t = ymd(new Date());
  let list = [];
  try { list = (await audits(addD(t,-1), t)).filter(a => a.pendingKPI); } catch(e) { return; }
  const grp = new Map(); perAuditor(list).forEach(a => { const k = a.line+'|'+a.date; if (!grp.has(k)) grp.set(k, []); grp.get(k).push(a); });
  list = [...grp.values()].map(g => ({...avgAudit(g), id: g[0].id})).sort((a,b)=>a.date.localeCompare(b.date)||a.line.localeCompare(b.line));
  if (!list.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="pend"><div class="pend-h"><b>รอกรอก Actual ${list.length} รายการ</b><span>Efficiency / Quality / PTP กรอกได้ถึง 10:00 น. ของวันถัดไป · หลังจากนั้นช่องที่ว่างนับเป็น 0</span></div><div class="pend-l">${
    list.map(a=>{ const dl = deadlineOf(a.date), hrs = Math.max(0,(dl-new Date())/36e5); return `<button type="button" class="pend-i" data-pid="${esc(a.id)}"><b>${esc(a.line)}</b><span>${dShort(a.date)} · ${esc(a.type)} · Process ${f1(a.procPct)}%</span><small class="${hrs<3?'down':''}">เหลือ ${hrs>=1?fmtInt(Math.floor(hrs))+' ชม.':fmtInt(Math.round(hrs*60))+' นาที'} (ถึง ${dShort(addD(a.date,1))} 10:00)</small></button>`; }).join('')
  }</div></div>`;
  box.querySelectorAll('[data-pid]').forEach(b => b.addEventListener('click', () => { const a = list.find(x=>x.id===b.dataset.pid); kpiModal(a.members); }));
}
function kpiModal(a){
  const arr = Array.isArray(a) ? a : [a]; a = arr[0];
  const k = a.k || {}, v = f => k[f] == null ? '' : esc(k[f]);
  const el = document.createElement('div'); el.className = 'scrim';
  el.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="กรอก Actual">
    <h3>กรอก Actual · ${esc(a.line)}</h3><div class="sub" style="margin:0 0 10px">${dTH(a.date)} · ${arr.length > 1 ? `ใช้กับทุก auditor ของไลน์นี้ (${arr.length} คน)` : esc(a.auditor)} · ${isAdmin() ? 'โหมด Admin' : 'กรอกได้ถึง ' + dTH(addD(a.date,1)) + ' 10:00 น.'}</div>
    <table class="kt2 km" style="min-width:0"><thead><tr><th>Result KPI</th><th>Target</th><th>Actual</th></tr></thead><tbody>
      <tr><th>Efficiency -15%</th><td class="in"><input class="num" data-k="effT" inputmode="decimal" value="${v('effT')}"></td><td class="in"><input class="num" data-k="effA" inputmode="decimal" value="${v('effA')}"></td></tr>
      <tr><th>Quality -15%</th><td class="in"><input class="num" data-k="qT" inputmode="decimal" value="${v('qT')}"></td><td class="in"><input class="num" data-k="qA" inputmode="decimal" value="${v('qA')}"></td></tr>
      <tr><th>PTP -20%</th><td class="in"><input class="num" data-k="ptpT" inputmode="decimal" value="${v('ptpT')}"></td><td class="in"><input class="num" data-k="ptpA" inputmode="decimal" value="${v('ptpA')}"></td></tr>
      <tr><th>Process Audit -50%</th><td class="v">${PROC_MAX}</td><td class="v">${f2(avg(arr.map(x=>x.proc)))}</td></tr>
    </tbody></table>
    <div class="sub" id="km-tot" style="margin:10px 0 0"></div><div class="err" id="km-err" hidden></div>
    <div class="ctl" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-a="close">ปิด</button><button class="btn pri" data-a="save">บันทึก Actual</button></div></div>`;
  document.body.appendChild(el);
  const read = () => Object.fromEntries([...el.querySelectorAll('[data-k]')].map(i=>[i.dataset.k, i.value.trim()]));
  const show = () => { const kk = read(), t = avg(arr.map(x => totalOf(kk, x.procPct))); el.querySelector('#km-tot').innerHTML = `Total ${kpiMissing(kk)?'(ชั่วคราว) ':''}<b style="color:${col(t)}">${f1(t)}%</b> <span class="lvl lvl-${level(t)}">${gLab(level(t))}</span>`; };
  el.addEventListener('input', show); show();
  el.addEventListener('click', async e => {
    const act = e.target.closest('[data-a]')?.dataset.a;
    if (e.target === el || act === 'close') { el.remove(); return; }
    if (act !== 'save') return;
    const kk = read(), err = el.querySelector('#km-err'), btn = e.target;
    btn.disabled = true; btn.textContent = 'กำลังบันทึก…';
    try { for (const x of arr) { const t = totalOf(kk, x.procPct); await call('updateKPI', x.id, kk, Math.round(t*10)/10, level(t), ADMIN); } clearCache(); el.remove(); toast('บันทึก Actual แล้ว'); loadPending(); if (PAGE !== 'assess') route(PAGE); }
    catch(x) { err.hidden = false; err.textContent = 'บันทึกไม่สำเร็จ: ' + x; btn.disabled = false; btn.textContent = 'บันทึก Actual'; }
  });
}

function initAssess(){
  renderChecklist(); bindAssess();
  const activeLines = LINE_MODELS, activeBUs = [...new Set(activeLines.map(model=>model.bu))];
  $('#f-line').innerHTML = `<option value="">${esc(I18N.t('assessment.ui.pickLine'))}</option>` + activeBUs.map(b => { const ls = activeLines.filter(model=>model.bu===b); return `<optgroup label="${esc(b)}">` + ls.map(model=>`<option value="${esc(lineModelName(model))}">${esc(model.line)}${model.leader?' · '+esc(model.leader):''}</option>`).join('') + '</optgroup>'; }).join('');
  $('#f-date').value = currentDate();
  $('#b-save').disabled = !AUDITOR_SESSION;
  $('#b-save').removeAttribute('title');
  $('#b-msg').textContent = '';
  const ppl = store.get('nise-trm-people', {}); if (ppl.mgr) $('#f-mgr').value = ppl.mgr;
  fillAuditors();
  const lastK = store.get('nise-v2-last', ''), dr = lastK && store.get(DRAFTS_KEY, {})[lastK];
  if (dr && dr.line && dr.date === $('#f-date').value && isLineActive(dr.line)) {
    $('#f-line').value = dr.line; if (dr.style) $('#f-style').value = dr.style;
    fillLeader(); $('#f-auditor').value = dr.auditor; fillAuditors();
    if (draftLoad(lastK)) toast(I18N.t('common.draftRestored', {auditor:dr.auditor, line:dr.line}));
  } else fillAuditors();
  updateTotals();
}

/* =================== ฟอร์มเปล่า A4 (พิมพ์ตามภาษาที่เลือก) =================== */
const BF_KEYS = ['line','leader','date','auditor','target','actual','proc','total','pass','fail','no','topic','crit','rm','sum','passMin','mgr','foot','processLabel','totalLabel','resultLabel'];
function blankFormHTML(){
  const L = Object.fromEntries(BF_KEYS.map(key => [key, I18N.t(`assessment.print.${key}`)])), bx = '<span class="bxi"></span>';
  const secName = c => {
    const name = I18N.t(`assessment.sections.${c.key}`);
    return name === c.key ? name : `${name} (${c.key})`;
  };
  const logo = (document.querySelector('.logo .nyg') || {}).src || '';
  const head = `<div class="bf-top"><div style="display:flex;align-items:center;gap:10px">${logo?`<img src="${logo}" alt="" style="width:30px;height:30px;background:#fff;border-radius:5px;padding:1px">`:''}<div><b>NiSE Assessment</b><small>Nanyang Integrated Shopfloor Excellence · V.2 STD</small></div></div><div class="bf-v">NiSE V2 · ${TOPICS.length} / ${ITEMS.length} · ${PROC_MAX}</div></div>`;
  const fields = `<div class="bf-fields">${[L.line,L.leader,L.date,L.auditor].map(x=>`<div>${esc(x)}:<span></span></div>`).join('')}</div>`;
  const kpi = `<table class="bf-kpi"><thead><tr><th></th><th>Efficiency 15%</th><th>Quality 15%</th><th>PTP 20%</th><th>${esc(L.proc)} / ${PROC_MAX}</th><th>${esc(L.total)}</th></tr></thead><tbody><tr><th>${esc(L.target)}</th><td></td><td></td><td></td><td style="text-align:center">${PROC_MAX}</td><td rowspan="2" class="res"><div style="height:16px"></div>${bx} ${esc(L.pass)} &nbsp; ${bx} ${esc(L.fail)}</td></tr><tr><th>${esc(L.actual)}</th><td></td><td></td><td></td><td></td></tr></tbody></table>`;
  let rows = '';
  CATS.forEach(c => {
    rows += `<tbody style="--sc:${c.color}"><tr class="sec"><td colspan="6">${esc(secName(c))} · ${c.w}%</td></tr></tbody>`;
    c.topics.forEach(([no,t0,sub0,subs0]) => {
      const [t,sub,subs] = tTopic(no,t0,sub0,subs0);
      rows += `<tbody>${subs.map((x,k)=>`<tr>${k===0?`<td class="no" rowspan="${subs.length}">${no}</td><td class="tp" rowspan="${subs.length}">${esc(t)} · ${esc(sub)}</td>`:''}<td>${esc(x)}</td><td class="bx">${bx}</td><td class="bx">${bx}</td>${k===0?`<td class="rm" rowspan="${subs.length}"></td>`:''}</tr>`).join('')}</tbody>`;
    });
  });
  const ck = `<table class="bf-ck"><colgroup><col style="width:6mm"><col class="c-tp"><col><col style="width:9mm"><col style="width:9mm"><col class="c-rm"></colgroup><thead><tr><th style="width:22px;text-align:center">${esc(L.no)}</th><th>${esc(L.topic)}</th><th>${esc(L.crit)}</th><th style="text-align:center">${esc(L.pass)}</th><th style="text-align:center">${esc(L.fail)}</th><th>${esc(L.rm)}</th></tr></thead>${rows}</table>`;
  const sum = `<div class="bf-sum"><b>${esc(L.sum)}</b><span>${esc(L.processLabel)}: <span class="ln"></span> / ${PROC_MAX}</span><span>${esc(L.totalLabel)}: <span class="ln"></span> %</span><span>${esc(L.resultLabel)}: ${bx} ${esc(L.passMin)} &nbsp; ${bx} ${esc(L.fail)}</span></div>`;
  const sig = `<div class="bf-sig">${[L.auditor,L.leader,L.mgr].map(x=>`<div>${esc(x)}<small>____/____/______</small></div>`).join('')}</div>`;
  return `<div class="bf" lang="${LANG}">${head}${fields}${kpi}${ck}${sum}${sig}<div class="bf-foot">${esc(L.foot)}</div></div>`;
}
async function printBlank(){
  $('#blank-form').innerHTML = blankFormHTML();
  try { await ensureReportPhotosLoaded($('#blank-form')); }
  catch (error) { window.__showErr('Unable to prepare print images: ' + (error.message || error)); return; }
  const t = document.title; document.title = 'NiSE_V2_Form_Blank_' + LANG.toUpperCase();
  document.body.classList.add('print-blank');
  const done = () => { document.body.classList.remove('print-blank'); document.title = t; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => { window.print(); setTimeout(done, 1500); }, 60);
}

/* =================== ADMIN (คนเดียวที่กรอก Actual) =================== */
let AUDITOR_SESSION = null;
function updateAuditorSessionUI(){
  const button = $('#auditor-signout');
  if (button) button.hidden = !AUDITOR_SESSION;
  const saveButton = $('#b-save');
  if (saveButton) {
    saveButton.disabled = !AUDITOR_SESSION;
    if (!saveButton.dataset.savingPhotoCount) saveButton.textContent = I18N.t('assessment.ui.save');
  }
}
let ADMIN_SESSION = null;
let ADMIN = '';   /* Legacy server-token placeholder; never store Supabase credentials here. */
const isAdmin = () => ADMIN_SESSION?.role?.role === 'admin' && ADMIN_SESSION.role.is_active === true;
const AUDITOR_BU_ORDER = ['G1', 'G2', 'G3', 'G4', 'TRM', 'EA'];
const auditorBUColor = bu => BU_COL[bu.startsWith('G') ? 'NY' + bu : bu] || '#5B6B82';
const MANAGE_PAGE_SIZE = 25;
const MANAGE_PAGES = {lineModel:1, auditors:1, assessment:1};
const MT = (key, params) => I18N.t(`manage.${key}`, params);
function initAdminRegistry(configLines, configAuditors){
  const defaults = (configLines || []).map(x => {
    const o = typeof x === 'string' ? {name:x} : x;
    const bu = String(o.bu || '').trim().toUpperCase();
    const name = String(o.name || '').trim();
    const line = String(o.line || name.replace(new RegExp('^' + bu + '\\s+', 'i'), '')).trim();
    return {id:String(o.id || name || line), line, bu, leader:String(o.leader || ''), image:String(o.image || o.photo || '').trim(), h1:o.h1 ?? '', active:o.active !== false};
  }).filter(x => x.line && x.bu);
  LINE_MODELS = defaults.map(x => ({
    id:String(x.id || lineModelName(x)),
    line:String(x.line || '').trim(),
    bu:String(x.bu || '').trim().toUpperCase(),
    leader:String(x.leader || '').trim(),
    image:String(x.image || '').trim(),
    active:x.active !== false
  })).filter(x => x.line && x.bu);
  AUDITOR_MODELS = (configAuditors || []).map(x => {
    const assignedBUs = Array.isArray(x.bus) ? x.bus : [x.bu];
    const bus = [...new Set(assignedBUs.map(bu=>String(bu || '').trim().toUpperCase()).filter(bu=>AUDITOR_BU_ORDER.includes(bu)))];
    return {
      id:String(x.id || x.name || ''),
      name:String(x.name || '').trim(),
      employeeId:String(x.employeeId ?? x['employee id'] ?? x.employee_id ?? '').trim(),
      position:String(x.position || x.pos || '').trim(),
      bus,
      sortBU:AUDITOR_BU_ORDER.find(bu=>bus.includes(bu)) || ''
    };
  }).filter(x => x.name && x.position && x.bus.length);
  syncLineRegistry();
}
function syncLineRegistry(){
  LINE_MODELS.forEach(model => {
    const name = lineModelName(model);
    if (!LINES.includes(name)) LINES.push(name);
    LINFO[name] = {...(LINFO[name] || {}), name, line:model.line, bu:model.bu, leader:model.leader, image:model.image};
  });
  BUS = [...new Set([...BUS, ...LINE_MODELS.map(model => model.bu)])];
  AUDS = AUDITOR_MODELS.flatMap(model => model.bus.map(bu=>({name:model.name, bu, pos:model.position})));
}
function applyConfig(cfg){
  BUS = cfg.bus || [];
  EXT_BU = cfg.ext || [];
  REPORT_LINE_MODELS = cfg.reportLines || [];
  LINES = [];
  LINFO = {};
  (cfg.reportLines || cfg.lines || []).forEach(x => {
    const o = typeof x === 'string' ? {name:x} : x;
    LINES.push(o.name);
    LINFO[o.name] = o;
  });
  initAdminRegistry(cfg.lines || [], cfg.auditors || []);
}
function managePage(rows, key){
  const totalPages = Math.max(1, Math.ceil(rows.length / MANAGE_PAGE_SIZE));
  const page = Math.min(MANAGE_PAGES[key], totalPages);
  MANAGE_PAGES[key] = page;
  const start = (page - 1) * MANAGE_PAGE_SIZE;
  return {
    rows: rows.slice(start, start + MANAGE_PAGE_SIZE),
    page,
    totalPages,
    start
  };
}
function managePagination(page, totalPages, start, totalItems, key){
  return `<nav class="manage-pagination" aria-label="${esc(MT('pagination.label'))}">
    <span class="manage-page-info">${esc(MT('pagination.range', {from:fmtInt(start + 1), to:fmtInt(Math.min(start + MANAGE_PAGE_SIZE, totalItems)), total:fmtInt(totalItems), pageSize:fmtInt(MANAGE_PAGE_SIZE)}))}</span>
    <div class="manage-page-controls">
      <button type="button" class="btn" data-manage-page="${key}" data-page-action="prev"${page === 1 ? ' disabled' : ''}>${esc(MT('pagination.previous'))}</button>
      <span class="manage-page-number">${esc(MT('pagination.page', {current:fmtInt(page), total:fmtInt(totalPages)}))}</span>
      <button type="button" class="btn" data-manage-page="${key}" data-page-action="next"${page === totalPages ? ' disabled' : ''}>${esc(MT('pagination.next'))}</button>
    </div>
  </nav>`;
}
function renderLineModelPage(){
  const rows = LINE_MODELS.slice().sort((a,b)=>buRank(a.bu)-buRank(b.bu)||a.bu.localeCompare(b.bu)||a.line.localeCompare(b.line));
  const page = managePage(rows, 'lineModel');
  $('#line-model-count').textContent = MT('lineModel.count', {active:fmtInt(rows.filter(x=>x.active).length), total:fmtInt(rows.length)});
  $('#line-model-table').innerHTML = rows.length ? `<div class="manage-table-wrap"><table class="manage-table">
    <thead><tr><th>${esc(MT('lineModel.line'))}</th><th>${esc(MT('lineModel.bu'))}</th><th>${esc(MT('lineModel.leader'))}</th><th>${esc(MT('lineModel.image'))}</th><th>${esc(MT('lineModel.status'))}</th></tr></thead>
    <tbody>${page.rows.map(model=>{
      const image = photoUrl(model.image);
      return `<tr>
      <td><span class="manage-primary">${esc(model.line)}</span></td>
      <td><span class="manage-bu">${esc(model.bu)}</span></td>
      <td>${model.leader?esc(model.leader):`<span class="manage-secondary">${esc(MT('lineModel.noLeader'))}</span>`}</td>
      <td>${image ? `<img class="manage-line-image" src="${esc(image)}" alt="${esc(MT('lineModel.imageAlt', {name:model.leader || MT('lineModel.leader')}))}" loading="lazy" onerror="this.remove()">` : `<span class="manage-secondary">${esc(MT('lineModel.noImage'))}</span>`}</td>
      <td><span class="manage-active${model.active?'':' off'}">${esc(MT(model.active?'lineModel.active':'lineModel.inactive'))}</span></td>
    </tr>`;
    }).join('')}</tbody></table></div>${managePagination(page.page, page.totalPages, page.start, rows.length, 'lineModel')}` : `<div class="manage-empty"><span class="manage-empty-icon">＋</span><strong>${esc(MT('lineModel.emptyTitle'))}</strong><span>${esc(MT('lineModel.emptyHint'))}</span></div>`;
}
function renderAuditorPage(){
  const sortBU = model => normalizeBU(model.sortBU || '');
  const rows = AUDITOR_MODELS.slice().sort((a,b)=>buRank(sortBU(a))-buRank(sortBU(b))||sortBU(a).localeCompare(sortBU(b))||a.name.localeCompare(b.name));
  const page = managePage(rows, 'auditors');
  $('#auditor-count').textContent = MT('auditors.count', {count:fmtInt(rows.length)});
  $('#auditor-table').innerHTML = rows.length ? `<div class="manage-table-wrap"><table class="manage-table">
    <thead><tr><th>${esc(MT('auditors.name'))}</th><th>${esc(MT('auditors.employeeId'))}</th><th>${esc(MT('auditors.position'))}</th><th>${esc(MT('auditors.auditorBU'))}</th></tr></thead>
    <tbody>${page.rows.map(model=>`<tr>
      <td><span class="manage-primary">${esc(model.name)}</span></td>
      <td>${model.employeeId ? esc(model.employeeId) : `<span class="manage-secondary">–</span>`}</td>
      <td>${esc(model.position)}</td>
      <td><div class="auditor-bu-list">${AUDITOR_BU_ORDER.map(bu => {
        const active = model.bus.includes(bu);
        return `<button type="button" class="auditor-bu-chip${active ? ' active' : ''}" data-auditor-id="${esc(model.id)}" data-auditor-bu="${bu}" aria-label="${esc(model.name + ' · ' + bu)}" aria-pressed="${active}" style="--bu-color:${auditorBUColor(bu)}">${esc(bu)}</button>`;
      }).join('')}</div></td>
    </tr>`).join('')}</tbody></table></div>${managePagination(page.page, page.totalPages, page.start, rows.length, 'auditors')}` : `<div class="manage-empty"><span class="manage-empty-icon">＋</span><strong>${esc(MT('auditors.emptyTitle'))}</strong><span>${esc(MT('auditors.emptyHint'))}</span></div>`;
}
function toggleAuditorBU(id, bu){
  const model = AUDITOR_MODELS.find(item=>item.id===id);
  if (!model || !AUDITOR_BU_ORDER.includes(bu)) return;
  const selected = new Set(model.bus);
  if (selected.has(bu)) selected.delete(bu); else selected.add(bu);
  model.bus = AUDITOR_BU_ORDER.filter(item=>selected.has(item));
  syncLineRegistry();
  renderAuditorPage();
  if ($('#f-line').value) fillAuditors();
}
function renderAssessmentPage(){
  const rows = ASSESSMENT_ROWS, page = managePage(rows, 'assessment');
  $('#assessment-count').textContent = MT('assessment.count', {criteria:fmtInt(rows.length), topics:fmtInt(TOPICS.length)});
  $('#assessment-table').innerHTML = rows.length ? `<div class="manage-table-wrap"><table class="manage-table">
    <thead><tr><th>${esc(MT('assessment.id'))}</th><th>${esc(MT('assessment.section'))}</th><th>${esc(MT('assessment.topic'))}</th><th>${esc(MT('assessment.subtitle'))}</th><th>${esc(MT('assessment.criterion'))}</th><th>${esc(MT('assessment.score'))}</th></tr></thead>
    <tbody>${page.rows.map(item=>`<tr>
      <td><span class="manage-primary">${esc(item.item_id)}</span></td>
      <td><span class="manage-bu">${esc(I18N.t(`assessment.sections.${item.section_code}`))}</span></td>
      <td>${esc(I18N.t(`assessment.topics.${item.topic_no}.title`))}</td>
      <td>${esc(I18N.t(`assessment.topics.${item.topic_no}.subtitle`))}</td>
      <td class="assessment-criterion">${esc(I18N.t(`assessment.items.${assessmentItemKey(item.item_id)}.criterion`))}</td>
      <td class="n">${esc(item.sub_points)} / ${esc(item.topic_points)}</td>
    </tr>`).join('')}    </tbody></table></div>${managePagination(page.page, page.totalPages, page.start, rows.length, 'assessment')}` : `<div class="manage-empty">${esc(MT('assessment.empty'))}</div>`;
}
function renderAdministrationPage(){
  if (!isAdmin()) return;
  const user = ADMIN_SESSION.user || {};
  const metadata = user.user_metadata || {};
  $('#admin-profile-name').value = String(metadata.full_name || metadata.name || '');
  $('#admin-profile-email').value = String(user.email || '');
  const pendingEmail = String(user.new_email || '').trim();
  const confirmation = $('#admin-email-confirmation-note');
  confirmation.hidden = !pendingEmail;
  confirmation.textContent = pendingEmail
    ? MT('administration.emailPending', {email:pendingEmail})
    : '';
}
function setAdminFormStatus(selector, message, isError){
  const status = $(selector);
  status.textContent = message;
  status.classList.toggle('is-error', Boolean(isError));
  status.hidden = false;
}
function bindAdministrationForms(){
  $('#admin-profile-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('[type="submit"]');
    const status = $('#admin-profile-status');
    status.hidden = true;
    button.disabled = true;
    try {
      const result = await window.NiseSupabase.updateAdminProfile(
        form.elements.displayName.value,
        form.elements.email.value
      );
      ADMIN_SESSION.user = result.user;
      renderAdministrationPage();
      const message = result.emailConfirmationPending
        ? MT('administration.emailPending', {email:result.emailConfirmationPending})
        : MT('administration.profileSaved');
      setAdminFormStatus('#admin-profile-status', message, false);
    } catch (error) {
      setAdminFormStatus('#admin-profile-status', error.message || String(error), true);
    } finally {
      button.disabled = false;
    }
  });
  $('#admin-password-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('[type="submit"]');
    const status = $('#admin-password-status');
    status.hidden = true;
    button.disabled = true;
    try {
      const currentPassword = form.elements.currentPassword.value;
      const newPassword = form.elements.newPassword.value;
      if (newPassword.length < 8) throw new Error(MT('administration.passwordTooShort'));
      if (newPassword !== form.elements.confirmPassword.value) {
        throw new Error(MT('administration.passwordMismatch'));
      }
      await window.NiseSupabase.updateAdminPassword(currentPassword, newPassword);
      form.reset();
      setAdminFormStatus('#admin-password-status', MT('administration.passwordUpdated'), false);
    } catch (error) {
      setAdminFormStatus('#admin-password-status', error.message || String(error), true);
    } finally {
      button.disabled = false;
    }
  });
}
function bindManagePagination(){
  const targets = {
    lineModel: ['#line-model-table', renderLineModelPage],
    auditors: ['#auditor-table', renderAuditorPage],
    assessment: ['#assessment-table', renderAssessmentPage]
  };
  Object.entries(targets).forEach(([key, [selector, render]]) => {
    $(selector).addEventListener('click', event => {
      const button = event.target.closest(`[data-manage-page="${key}"]`);
      if (!button || button.disabled) return;
      MANAGE_PAGES[key] += button.dataset.pageAction === 'next' ? 1 : -1;
      render();
    });
  });
  $('#auditor-table').addEventListener('click', event => {
    const button = event.target.closest('[data-auditor-id][data-auditor-bu]');
    if (button) toggleAuditorBU(button.dataset.auditorId, button.dataset.auditorBu);
  });
}
function renderAdminPages(){
  if (!isAdmin()) return;
  renderLineModelPage();
  renderAuditorPage();
  renderAssessmentPage();
  renderAdministrationPage();
}
async function refreshLineModelsFromFile(){
  $('#line-model-table').innerHTML = `<div class="manage-empty">${esc(MT('lineModel.loading'))}</div>`;
  try {
    const config = await call('getConfig');
    if (PAGE !== 'line-model') return;
    applyConfig(config);
    refreshLineChoices();
    renderLineModelPage();
    renderHome();
  } catch(e) {
    const message = MT('lineModel.loadFailed', {error:e.message || String(e)});
    $('#line-model-table').innerHTML = `<div class="empty">${esc(message)}</div>`;
    toast(message, {assertive:true});
  }
}
function refreshLineChoices(){
  const select = $('#f-line');
  if (!select) return;
  const current = select.value, options = LINE_MODELS;
  const groups = [...new Set(options.map(model=>model.bu))];
  select.innerHTML = `<option value="">${esc(I18N.t('assessment.ui.pickLine'))}</option>` + groups.map(bu => {
    const lines = options.filter(model=>model.bu===bu);
    return `<optgroup label="${esc(bu)}">${lines.map(model=>`<option value="${esc(lineModelName(model))}">${esc(model.line)}${model.leader?' · '+esc(model.leader):''}</option>`).join('')}</optgroup>`;
  }).join('');
  if (isLineConfigured(current)) select.value = current;
  else if (current) { select.value = ''; $('#f-leader').value = ''; fillAuditors(); }
  const homeLine = $('#h-who').dataset.line;
  if ((homeLine && !isLineConfigured(homeLine)) || (CUR_BU && !lineModelsForBU(CUR_BU, false).length)) showBU();
}
function openAdminModalError(form, message){
  const error = form.querySelector('.manage-form-error');
  error.dataset.i18n = message;
  error.textContent = MT(message.slice('manage.'.length));
  error.hidden = false;
}
const reportLineToggleLabel = () => I18N.t(SHOW_ALL_AUDIT_LINES ? 'home.showAllAuditLines' : 'home.showKpiLines');
function syncReportLineToggle(){
  document.querySelectorAll('[data-bu-line-toggle]').forEach(toggle => {
    const label = reportLineToggleLabel();
    toggle.setAttribute('aria-checked', String(SHOW_ALL_AUDIT_LINES));
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.querySelector('[data-line-label="kpi"]').textContent = I18N.t('home.showKpiLines');
    toggle.querySelector('[data-line-label="all"]').textContent = I18N.t('home.showAllAuditLines');
  });
}
function buildBuBars(){
  if (isVer(CUR_BU) && !isAdmin()) setBU('');
  [...(IMP_ON ? ['p-improve'] : []),'p-daily','p-line','p-action','p-period','p-exec'].forEach(id => {
    const sec = $('#' + id); if (!sec) return; let bar = sec.querySelector(':scope > .bu-bar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'bu-bar noprint'; sec.insertBefore(bar, sec.firstElementChild); }
    if (!sec.dataset.buBarBound) {
      sec.dataset.buBarBound = 'true';
      sec.addEventListener('click', e => {
        const toggle = e.target.closest('[data-bu-line-toggle]');
        if (toggle) {
          SHOW_ALL_AUDIT_LINES = !SHOW_ALL_AUDIT_LINES;
          sbRankPage = 0;
          route(PAGE);
          syncReportLineToggle();
          return;
        }
        const b = e.target.closest('[data-bu]');
        if (!b) return;
        setBU(b.dataset.bu === '*' ? '' : b.dataset.bu);
        route(PAGE);
      });
    }
    const showLineToggleInHeader = ['p-period','p-exec'].includes(id);
    const showLineToggleInDailyToolbar = id === 'p-daily';
    if (showLineToggleInHeader) sec.querySelector(':scope > .card-h > [data-bu-line-toggle]')?.remove();
    if (showLineToggleInDailyToolbar) sec.querySelector('.daily-view-controls > [data-bu-line-toggle]')?.remove();
    const hasLineToggle = ['p-daily','p-action','p-period','p-exec'].includes(id);
    const lineToggle = hasLineToggle ? `<button type="button" class="bu-line-toggle" data-bu-line-toggle role="switch" aria-checked="${SHOW_ALL_AUDIT_LINES}" aria-label="${esc(reportLineToggleLabel())}" title="${esc(reportLineToggleLabel())}"><span class="bu-line-toggle-track" aria-hidden="true"><i></i></span><b><span data-line-label="kpi">${esc(I18N.t('home.showKpiLines'))}</span><span data-line-label="all">${esc(I18N.t('home.showAllAuditLines'))}</span></b></button>` : '';
    bar.innerHTML = '<span>BU</span>' + buList().map(b => `<button type="button" data-bu="${esc(b)}" aria-pressed="${b === CUR_BU && !!b}"${isVer(b) ? ` class="ver" title="${esc(rT('reports.common.verificationBU'))}"` : ''}>${esc(buName(b))}${isVer(b) ? ' 🔒' : ''}</button>`).join('') + `<button type="button" data-bu="*" aria-pressed="${!CUR_BU}">${esc(rT('reports.common.allBU'))}</button>` + lineToggle;
    if (showLineToggleInHeader) {
      const toggle = bar.querySelector('[data-bu-line-toggle]');
      const header = sec.querySelector(':scope > .card-h');
      const controls = header?.querySelector('.period-controls,.ctl');
      if (toggle && header) header.insertBefore(toggle, controls);
    }
    if (showLineToggleInDailyToolbar) {
      const toggle = bar.querySelector('[data-bu-line-toggle]');
      const controls = sec.querySelector('.daily-view-controls');
      if (toggle && controls) controls.appendChild(toggle);
    }
  });
}
function applyAdmin(){
  document.body.classList.toggle('is-admin', isAdmin());
  $('#admin-lbl').textContent = isAdmin() ? MT('admin.access') + ' ✓' : MT('admin.access');
  if (READY) {
    buildBuBars();
    if (ADMIN_PAGES.includes(PAGE) && !isAdmin()) go('home');
    else if (PAGE === 'home') renderHome();
    renderAdminPages();
  }
  KF.forEach(f => { const i = $('#k-'+f); i.disabled = false; i.placeholder = ''; });   /* ทุกคนกรอก Actual ได้ */
  loadPending();
  if (READY && PAGE === 'daily') renderDailyLines();
  if (READY && PAGE === 'exec' && !isAdmin()) go('home');
}
function adminModal(){
  const alreadyAdmin = isAdmin();
  const el = document.createElement('div'); el.className = 'scrim';
  el.innerHTML = `<div class="modal manage-modal" role="dialog" aria-modal="true" aria-labelledby="admin-dialog-title">
    <div class="manage-modal-head"><div><h3 id="admin-dialog-title">${esc(MT(alreadyAdmin?'admin.access':'admin.loginTitle'))}</h3><div class="sub" style="margin:0">${esc(MT(alreadyAdmin?'admin.authenticatedTitle':'admin.signInHint'))}</div></div><button type="button" class="btn" data-a="close" aria-label="${esc(MT('admin.close'))}">×</button></div>
    ${alreadyAdmin?`<p class="sub">${esc(MT('admin.authenticatedAs', {email:ADMIN_SESSION.user.email || ''}))}</p><p class="manage-form-error" id="admin-login-error" role="alert" hidden></p><div class="manage-form-actions"><button type="button" class="btn" data-a="close">${esc(MT('admin.close'))}</button><button type="button" class="btn pri" data-a="logout">${esc(MT('admin.logout'))}</button></div>`:`<form id="admin-login-form" class="manage-form"><div class="fld wide"><label for="admin-password">${esc(MT('auditorAuth.password'))}</label><input class="inp" id="admin-password" name="password" type="password" autocomplete="current-password" required aria-describedby="admin-login-error"></div><p class="manage-form-error" id="admin-login-error" role="alert" hidden></p><div class="manage-form-actions"><button type="button" class="btn" data-a="close">${esc(MT('admin.cancel'))}</button><button type="submit" class="btn pri">${esc(MT('admin.signIn'))}</button></div></form>`}
  </div>`;
  document.body.appendChild(el);
  const passwordInput = el.querySelector('#admin-password');
  if (passwordInput) passwordInput.focus();
  el.addEventListener('click', e => {
    const form = el.querySelector('#admin-login-form');
    if (form?.dataset.submitting === 'true') return;
    if (e.target === el || e.target.closest('[data-a="close"]')) { el.remove(); return; }
    if (e.target.closest('[data-a="logout"]')) {
      const errorBox = el.querySelector('#admin-login-error');
      const button = e.target.closest('[data-a="logout"]');
      button.disabled = true;
      window.NiseSupabase.signOut().then(() => {
        window.location.reload();
      }).catch(error => {
        errorBox.textContent = `${MT('admin.signInFailed')}: ${error.message || error}`;
        errorBox.hidden = false;
        button.disabled = false;
      });
    }
  });
  const form = el.querySelector('#admin-login-form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const errorBox = el.querySelector('#admin-login-error');
    const button = form.querySelector('[type="submit"]');
    form.dataset.submitting = 'true';
    button.disabled = true;
    errorBox.hidden = true;
    window.NiseSupabase.signInAdmin(form.elements.password.value)
      .then(() => {
        window.location.hash = '#administration';
        window.location.reload();
      })
      .catch(error => {
        errorBox.textContent = `${MT('admin.signInFailed')}: ${error.message || error}`;
        errorBox.hidden = false;
        form.dataset.submitting = 'false';
        button.disabled = false;
      });
  });
}
/* หน้าประเมิน: แสดง Target / Actual ที่ Admin กรอกไว้แล้วของไลน์+วันนี้ (อ่านอย่างเดียวสำหรับ auditor) */
async function showLineKPI(){
  const l = $('#f-line').value, d = $('#f-date').value; if (!l || !d) return;
  let list = []; try { list = await audits(d, d); } catch(e) { return; }
  const a = list.filter(x => x.line === l && [x.k.effA, x.k.qA, x.k.ptpA].some(v => v !== '' && v != null)).sort((x,y)=>x.ts.localeCompare(y.ts)).pop();
  if (!a || $('#f-line').value !== l) return;
  KF.forEach(f => { if (/^(h1|ms|hc)$/.test(f)) return; const i = $('#k-'+f); if (a.k[f] !== '' && a.k[f] != null && document.activeElement !== i && (/A$/.test(f) ? !i.value : true)) i.value = a.k[f]; });
  updateTotals();
}
/* H1 / Multi-skill: ใช้ค่าที่คนในไลน์กรอกไว้ล่าสุด (เติมเฉพาะช่องว่าง) */
async function fillLineHM(){
  const l = $('#f-line').value, d = $('#f-date').value; if (!l || !d) return;
  let list = []; try { list = await audits(addD(d, -35), d); } catch(e) { return; }
  if ($('#f-line').value !== l) return;
  const mine = list.filter(x => x.line === l).sort((x,y)=>String(x.ts).localeCompare(String(y.ts)));
  ['h1','ms','hc'].forEach(f => { const i = $('#k-'+f), w = mine.filter(x => x.k && x.k[f] !== '' && x.k[f] != null).pop(); if (!i.value && w && document.activeElement !== i) i.value = w.k[f]; });
  if (!$('#k-h1').value && LINFO[l]?.h1) $('#k-h1').value = LINFO[l].h1;
  updateTotals();
}

/* =================== PAGE 0 : HOME =================== */
function applyReportLanguage(){
  ['#p-daily', '#p-line', '#p-action', '#p-period'].forEach(selector => document.querySelector(selector)?.setAttribute('data-i18n-dynamic', ''));
  const text = (selector, key) => {
    const el = document.querySelector(selector);
    if (el) el.textContent = I18N.t(key);
  };
  const attr = (selector, name, key) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(name, I18N.t(key));
  };
  text('#p-daily h1', 'reports.daily.title');
  text('#d-tabs [data-v="sum"] .dr-tab-label-full', 'reports.daily.summaryTab');
  text('#d-tabs [data-v="sum"] .dr-tab-label-short', 'reports.daily.summaryTabShort');
  text('#d-tabs [data-v="line"] .dr-tab-label-full', 'reports.daily.ptpTab');
  text('#d-tabs [data-v="line"] .dr-tab-label-short', 'reports.daily.ptpTabShort');
  text('#p-daily .daily-report-grid .card:first-child .card-h h2', 'reports.daily.tableTitle');
  text('#p-daily .daily-report-grid .card:last-child .card-h h2', 'reports.daily.issuesTitle');
  text('#d-pdf .d-pdf-label', 'reports.common.export');
  text('#p-line h1', 'reports.line.title');
  text('#lr-png .lr-png-label', 'reports.common.export');
  text('#p-action h1', 'reports.action.title');
  text('#ap-photo-toggle + .ap-picture-switch + svg + span', 'reports.action.showPhotos');
  text('#ap-filter option[value=""]', 'reports.action.allItems');
  text('#ap-filter option[value="photo"]', 'reports.action.onlyWithPhotos');
  text('#ap-pdf .ap-pdf-label', 'reports.action.pdf');
  text('#p-period h1', 'reports.period.title');
  text('#w-mode [data-v="week"]', 'reports.period.week');
  text('#w-mode [data-v="month"]', 'reports.period.month');
  text('#sr-export-btn .sr-export-label', 'reports.common.export');
  const exportMenu = $('#sr-export-menu');
  if (exportMenu) {
    exportMenu.setAttribute('aria-label', I18N.t('reports.common.export'));
    exportMenu.querySelector('[data-export="png"]').textContent = I18N.t('reports.period.downloadPng');
    exportMenu.querySelector('[data-export="pdf"]').textContent = I18N.t('reports.period.pdfSingle');
    exportMenu.querySelector('[data-export="deck"]').textContent = I18N.t('reports.period.pdfSlides');
  }
  const reportPeriod = $('#w-period');
  if (reportPeriod) reportPeriod.setAttribute('aria-label', I18N.t('reports.period.reportPeriod'));
  document.querySelectorAll('.bu-bar [data-bu="*"]').forEach(el => { el.textContent = I18N.t('reports.common.allBU'); });
  document.querySelectorAll('#p-daily .date-step[data-date-step="-1"], #p-line .date-step[data-date-step="-1"], #p-action .date-step[data-date-step="-1"]').forEach(el => el.setAttribute('aria-label', I18N.t('reports.common.previousDay')));
  document.querySelectorAll('#p-daily .date-step[data-date-step="1"], #p-line .date-step[data-date-step="1"], #p-action .date-step[data-date-step="1"]').forEach(el => el.setAttribute('aria-label', I18N.t('reports.common.nextDay')));
  attr('#d-date', 'aria-label', 'common.selectDate');
  attr('#lr-date', 'aria-label', 'common.selectDate');
  ['#d-pdf', '#lr-png'].forEach(selector => {
    const el = document.querySelector(selector);
    if (el) {
      el.setAttribute('aria-label', I18N.t('reports.common.export'));
      el.title = I18N.t('reports.common.export');
    }
  });
  attr('#lr-line-trigger', 'aria-label', 'reports.common.selectLine');
  attr('#lr-line-menu', 'aria-label', 'reports.common.selectLine');
  attr('#ap-date', 'aria-label', 'common.selectDate');
  attr('#ap-photo-toggle', 'aria-label', 'reports.action.showPhotos');
  attr('#ap-line-trigger', 'aria-label', 'reports.common.selectLine');
  attr('#ap-line-menu', 'aria-label', 'reports.common.selectLine');
  ['#ap-pdf', '#sr-export-btn'].forEach(selector => {
    const el = document.querySelector(selector);
    if (el) {
      el.setAttribute('aria-label', I18N.t(selector === '#ap-pdf' ? 'reports.action.pdf' : 'reports.common.export'));
      el.title = I18N.t(selector === '#ap-pdf' ? 'reports.action.pdf' : 'reports.common.export');
    }
  });
}
function applyLang(){
  document.documentElement.lang = LANG;
  document.title = I18N.t('common.documentTitle');
  I18N.translateDOM(document.querySelector('.hdr'));
  updateMobileMenuToggleLabel();
  updateLanguageToggleLabel();
  updateThemeToggleLabel();
  $('#language-current-flag').dataset.lang = LANG;
  $('#language-menu').querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.lang === LANG)));
  $('#pp-guide').innerHTML = `<b>${esc(I18N.t('assessment.ui.guideTitle'))}</b> ${esc(I18N.t('assessment.ui.guideText'))}`;
  I18N.translateDOM(document.querySelector('#p-assess'));
  applyReportLanguage();
  applyExecutiveLanguage();
  if ($('#f-aud-sel').options.length) fillAuditors();
  const o = $('#f-line').querySelector('option[value=""]'); if (o) o.textContent = I18N.t('assessment.ui.pickLine');
  const saveButton = $('#b-save');
  const photoCount = Number(saveButton.dataset.savingPhotoCount) || 0;
  saveButton.textContent = photoCount
    ? `${I18N.t('common.saving')} 📷 ${photoCount}`
    : I18N.t('assessment.ui.save');
  syncReportLineToggle();
  refreshAPActionCountLabels();
  translateThaiDOM();
}
function stabilizeTableWidths(root){
  const tables = [];
  if (root?.nodeType === 1 && root.matches('table') && !root.closest('.bf')) tables.push(root);
  if (root && typeof root.querySelectorAll === 'function') {
    tables.push(...[...root.querySelectorAll('table')].filter(table => !table.closest('.bf')));
  }
  tables.forEach(table => {
    table.classList.add('i18n-stable-table');
    table.querySelectorAll('th,td').forEach(cell => {
      if (cell.colSpan > 1 || cell.querySelector('button,a,input,select,textarea,[role="button"],br')) return;
      if (table.closest('#sb-rank') && cell.matches('td.rk,td.sc-big,td.latest-score,td.ms-ratio,td.ms-percent,td.eff-h1')) {
        cell.classList.remove('i18n-ellipsis');
        return;
      }
      cell.classList.add('i18n-ellipsis');
      const text = cell.textContent.replace(/\s+/g, ' ').trim();
      if (cell.dataset.i18nCellTitle !== undefined) {
        if (text) {
          cell.dataset.i18nCellTitle = text;
          cell.title = text;
        } else {
          delete cell.dataset.i18nCellTitle;
          cell.removeAttribute('title');
        }
      } else if (text && !cell.hasAttribute('title')) {
        cell.dataset.i18nCellTitle = text;
        cell.title = text;
      }
    });
  });
}
const tableWidthObserver = new MutationObserver(records => {
  records.forEach(record => {
    const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
    if (target) stabilizeTableWidths(target.closest('table') || target);
    record.addedNodes.forEach(node => {
      if (node.nodeType === 1) stabilizeTableWidths(node);
    });
  });
});
tableWidthObserver.observe(document.body, {childList:true, subtree:true});
stabilizeTableWidths(document);
function updateMobileMenuToggleLabel(){
  const isOpen = $('#mobile-menu-toggle').getAttribute('aria-expanded') === 'true';
  $('#mobile-menu-toggle').setAttribute('aria-label', I18N.t(isOpen ? 'common.closeToolsMenu' : 'common.openToolsMenu'));
}
function updateLanguageToggleLabel(){
  const label = I18N.t('common.changeLanguage', {language:LOCALE_NAMES[LANG]});
  $('#language-toggle').setAttribute('aria-label', label);
  $('#language-toggle').title = label;
}
function updateThemeToggleLabel(){
  const label = I18N.t(THEME === 'dark' ? 'common.switchToLightTheme' : 'common.switchToDarkTheme');
  $('#theme-toggle').setAttribute('aria-label', label);
  $('#theme-toggle').setAttribute('aria-pressed', String(THEME === 'dark'));
  $('#theme-toggle').title = label;
  $('#theme-toggle-label').textContent = label;
}
function setTheme(theme){
  THEME = theme;
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('nise-theme', theme); } catch(e) {}
}
function setLang(l){
  if (l === LANG) return;
  const dailyDetail = document.querySelector('.scrim.dmw');
  const dailyDetailState = dailyDetail ? {
    id: dailyDetail.dataset.auditId,
    category: dailyDetail.dataset.category || null
  } : null;
  const actionModal = PAGE === 'action' ? getActionLanguageModalState() : null;
  const summaryCalcModal = PAGE === 'period'
    ? document.querySelector('.ex-modal-scrim[data-summary-calc-kind]')
    : null;
  const summaryCalcKind = summaryCalcModal?.dataset.summaryCalcKind;
  summaryCalcModal?.querySelector('[data-a="close"]')?.click();
  const execModals = PAGE === 'exec' ? [...document.querySelectorAll('.scrim.ex-modal-scrim')] : [];
  const execModal = execModals[execModals.length - 1] || null;
  const execModalKind = execModal?.dataset.execModalKind;
  const execModalReturnFocus = execModal?._returnFocus;
  execModals.forEach(modal=>modal._close ? modal._close(false) : modal.remove());
  const periodFrom = PAGE === 'period' && W.list
    ? W.list[+$('#w-period').value || 0]?.from
    : null;
  LANG = I18N.setLocale(l);
  /* วาด checklist ใหม่ในภาษาที่เลือก แล้วคืนค่าที่ติ๊ก / หมายเหตุ / รูป */
  const photos = {...S.photos};
  renderChecklist();
  ITEMS.forEach((_,i) => setScore(i, S.scores[i]));
  Object.entries(S.notes).forEach(([k,v]) => { const inp = document.querySelector(`[data-note="${k}"]`); if (inp) inp.value = v; });
  S.photos = {}; Object.entries(photos).forEach(([no,d]) => setPhoto(+no, d));
  applyLang(); renderWeekPicker('home', HOME_WEEK); syncPeriodBUFilter(); updateTotals(); renderHome(); if (!$('#h-who').hidden) showWho($('#h-who').dataset.line); if (!$('#h-lines').hidden) $('#bu-cur').textContent = buName(CUR_BU);
  if (PAGE === 'daily') {
    renderDaily();
    if (dailyDetailState?.id) drModal(dailyDetailState.id, dailyDetailState.category, document.activeElement);
  }
  if (PAGE === 'line') renderLR();
  if (PAGE === 'action') {
    renderAP().then(() => restoreActionLanguageModal(actionModal));
  }
  if (PAGE === 'improve' && IMP.A) drawIMP();
  if (PAGE === 'period') {
    fillPeriods();
    if (periodFrom) {
      const periodIndex = W.list.findIndex(period => period.from === periodFrom);
      if (periodIndex >= 0) $('#w-period').value = String(periodIndex);
    }
    renderPeriod().then(() => {
      if (summaryCalcKind) openSummaryCalcModal(summaryCalcKind);
    });
  }
  if (PAGE === 'exec') {
    renderExec().then(() => {
      if (execModalKind) restoreExecModal(execModalKind, execModalReturnFocus);
    });
  }
  if (ADMIN_PAGES.includes(PAGE)) renderAdminPages();
  translateThaiDOM();
}
const BU_COL = { NYG1:'#1A4593', NYG2:'#127A86', NYG3:'#9A6A00', NYG4:'#5A3EA0', TRM:'#B5531C', EA:'#2E7D4E', CENTER:'#5B6B82' };
const HOME_WEEK = { mode:'week', selectedDate:'', draftDate:'' };
const BU_ALL_AUDIT_LINES = new Set();
let buRenderToken = 0;
async function renderBUs(){
  const renderId = ++buRenderToken;
  const date = $('#f-date').value || reportToday();
  const weekFrom = monday(HOME_WEEK.selectedDate || reportToday()), weekTo = addD(weekFrom, 6);
  const weekDays = Array.from({length:6},(_,i)=>addD(weekFrom,i));
  let done = new Map(), dayLines = new Map(weekDays.map(day=>[day,new Set()]));
  try {
    const weekRowsPromise = audits(weekFrom, weekTo);
    const statusRowsPromise = date >= weekFrom && date <= weekTo ? weekRowsPromise : audits(date, date);
    const [weekRows, statusRows] = await Promise.all([weekRowsPromise, statusRowsPromise]);
    if(renderId!==buRenderToken) return;
    lineDays(weekRows).filter(a=>OK_TYPE(a.type)).forEach(a=>{ if(dayLines.has(a.date)) dayLines.get(a.date).add(a.line); });
    lineDays(statusRows).filter(a=>a.date===date&&OK_TYPE(a.type)).forEach(a=>done.set(a.line,a));
  }
  catch(e) { if(renderId!==buRenderToken) return; $('#bcards').innerHTML = loadErrorEmpty(e); return; }
  if(renderId!==buRenderToken) return;
  const visibleBUs = buList().filter(b => lineModelsForBU(b, false).length);
  if (CUR_BU && !visibleBUs.includes(CUR_BU)) setBU('');
  $('#bcards').innerHTML = visibleBUs.map(b => {
    const models = lineModelsForBU(b, false);
    const ls = models.filter(model => model.active).map(lineModelName), activeLines = new Set(ls), n = ls.filter(l => done.has(l)).length;
    const allLines = new Set(models.map(lineModelName)), showAllAuditLines = BU_ALL_AUDIT_LINES.has(b);
    const hasInactive = models.some(model => !model.active);
    const today = reportToday();
    const days = weekDays.map((day, index) => {
      const count = [...(dayLines.get(day) || [])].filter(line => showAllAuditLines ? allLines.has(line) || buOf(line) === b : activeLines.has(line)).length;
      const weekday = localizedWeekday(pd(day), false);
      const current = day === today;
      const shortDay = localizedWeekday(pd(day), true);
      const todayLabel = current ? ` · ${I18N.t('common.today')}` : '';
      const summary = I18N.t('home.dayAuditSummary', {
        weekday, date:dmy(day), count, unit:I18N.t(count === 1 ? 'home.lineUnitSingular' : 'home.lineUnit'), today:todayLabel
      });
      return `<span class="bcard-day${count ? '' : ' is-empty'}${current ? ' is-current' : ''}" data-i18n-dynamic data-short="${esc(shortDay)}" title="${esc(summary)}" aria-label="${esc(summary)}">${count || '–'}</span>`;
    }).join('');
    const toggleLabel = I18N.t(showAllAuditLines ? 'home.showKpiLines' : 'home.showAllAuditLines');
    return `<div class="bcard${hasInactive?' has-inactive':''}${b === CUR_BU ? ' is-selected' : ''}" data-bu="${esc(b)}" style="--mc:${BU_COL[b] || '#5B6B82'}"><button type="button" class="bcard-select" data-bu="${esc(b)}" aria-label="${esc(buName(b))}" aria-pressed="${b === CUR_BU}"><span class="bl">${esc(buName(b))}</span><b>${esc(buName(b))}</b>${ls.length ? '' : `<span class="ls">${i18nText('home.noLinesYet')}</span>`}<em class="st${n ? ' ok' : ''}">${i18nText('home.buAssessments', {n, m:ls.length})}</em><span class="bcard-days" title="${esc(weekRangeText(weekFrom))}">${days}</span>${EXT_BU.includes(b) ? `<span class="ls">${i18nText('home.webResult', {bu:b})}</span>` : ''}</button><button type="button" class="bcard-line-toggle" data-bu-toggle="${esc(b)}" aria-pressed="${showAllAuditLines}" aria-label="${esc(toggleLabel)}" title="${esc(toggleLabel)}"><span aria-hidden="true"></span></button></div>`;
  }).join('') || i18nEmpty('home.noActiveProductionLines');
}
function showBU(){ $('#h-bu').hidden = false; $('#h-lines').hidden = true; $('#h-who').hidden = true; renderBUs(); }
function pickBU(b){ if (!lineModelsForBU(b, false).length) { toast(I18N.t('home.noLinesInBU')); return; } setBU(b); $('#h-bu').hidden = true; $('#h-lines').hidden = false; $('#h-who').hidden = true; $('#bu-cur').textContent = buName(b); renderHome(); window.scrollTo({top:0, behavior:'smooth'}); }
async function renderHome(){
  if (!$('#h-bu').hidden) return renderBUs();
  const date = $('#f-date').value || reportToday(), box = $('#lcards');
  const models = lineModelsForBU(CUR_BU, false)
    .slice()
    .sort((a, b) => {
      if (a.active !== b.active) return a.active ? -1 : 1;
      const aNumber = Number((a.line.match(/\d+/) || [])[0]);
      const bNumber = Number((b.line.match(/\d+/) || [])[0]);
      return aNumber - bNumber || a.line.localeCompare(b.line);
    });
  if (!models.length) { box.innerHTML = i18nEmpty('home.noLinesInBU'); return; }
  let done = new Map();
  try { lineDays((await audits(date, date)).filter(a => inBU(a.line))).forEach(a => done.set(a.line, a)); }
  catch(e) { box.innerHTML = loadErrorEmpty(e); return; }
  const renderLineCard = model => {
    const l = lineModelName(model);
    const info = LINFO[l] || {}, ph = photoUrl(info.image || info.photo).replace('sz=w120', 'sz=w300'), a = done.get(l);
    const inactive = !model.active;
    const ini = esc((lineLab(l).match(/\d+/) || [lineLab(l).slice(0,2)])[0]);
    const mi = lineMeta(l);
    const st = a ? `<em class="st ${a.grade === 'ผ่าน' ? 'ok' : 'ng'}" style="font-style:normal">${i18nText(a.n === 1 ? 'home.assessmentCountSingular' : 'home.assessmentCount', {count:a.n, percentage:f1(a.pct)})}</em>` : `<em class="st" style="font-style:normal">${i18nText('home.lineNotAssessed')}</em>`;
    return `<button type="button" class="lcard${inactive ? ' is-inactive' : ''}" data-line="${esc(l)}">${inactive ? `<span class="lcard-inactive">${i18nText('home.excludedFromKpi')}</span>` : ''}<span class="pic">${ini}${ph ? `<img src="${esc(ph)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span><b>${esc(lineLab(l))}</b><span>${esc(info.leader || '–')}</span>${mi.product ? `<span style="font-size:12.5px">${esc(mi.product)} · ${esc(mi.style)}</span>` : ''}${st}</button>`;
  };
  const activeModels = models.filter(model => model.active);
  const inactiveModels = models.filter(model => !model.active);
  box.innerHTML =
    (activeModels.length ? `<div class="lcards-row">${activeModels.map(renderLineCard).join('')}</div>` : '') +
    (inactiveModels.length ? `<div class="lcards-row lcards-inactive">${inactiveModels.map(renderLineCard).join('')}</div>` : '');
}
/* ---- ขั้นที่ 2: เลือกชื่อ auditor ของไลน์ ---- */
const ini2 = n => { const w = String(n).trim().split(/\s+/).filter(Boolean); return ((w[0]||'?')[0] + (w.length > 1 ? w[w.length-1][0] : '')).toUpperCase(); };
async function showWho(l){
  if (!isLineActive(l)) { toast(I18N.t('home.lineNotActive')); showBU(); return; }
  if (buOf(l) !== CUR_BU) setBU(buOf(l));
  $('#h-lines').hidden = true; $('#h-bu').hidden = true; $('#h-who').hidden = false;
  const date = $('#f-date').value || reportToday(), mi = lineMeta(l), list = audsOf(l);
  $('#who-line').textContent = l + (mi.product ? ` · ${mi.product} · ${mi.style}` : '');
  const whoHintParams = {line:l, date:dmyFull(date)};
  $('#who-sub').setAttribute('data-i18n', 'home.whoHint');
  $('#who-sub').setAttribute('data-i18n-params', JSON.stringify(whoHintParams));
  $('#who-sub').textContent = I18N.t('home.whoHint', whoHintParams);
  $('#h-who').dataset.line = l;
  const me = (store.get('nise-trm-people', {}).auditor || '').toLowerCase();
  const card = (r, a) => { const ph = r.photo ? photoSrc(r.photo, 200) : '';
    return `<button type="button" class="acard${r.name.toLowerCase()===me?' me':''}" data-aud="${esc(r.name)}" style="--mc:${mColor(r.bu || r.name)}"><span class="pic">${esc(ini2(r.name))}${ph ? `<img src="${esc(ph)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span><b>${esc(r.name)}</b><span><span class="bu">${esc(r.bu)}</span> · ${esc(r.pos)}</span>${a ? `<em class="st ok">✓ ${i18nText('home.submitted')} ${f1(a.pct)}%</em>` : `<em class="st">${i18nText('home.notSubmitted')}</em>`}</button>`; };
  const draw = done => { $('#acards').innerHTML = list.length ? list.map(r => card(r, done.get(r.name.toLowerCase()))).join('') : i18nEmpty('home.noRegisteredAuditors'); };
  draw(new Map());
  try { const all = perAuditor((await audits(date, date)).filter(a => OK_TYPE(a.type) && inBU(a.line) && a.line === l)); if ($('#h-who').dataset.line === l) draw(new Map(all.map(a => [a.auditor.trim().toLowerCase(), a]))); } catch(e) {}
  window.scrollTo({top:0, behavior:'smooth'});
}
function hideWho(){ $('#h-who').hidden = true; $('#h-lines').hidden = false; $('#h-bu').hidden = true; }
function setAuditor(name){
  const sel = $('#f-aud-sel'), inp = $('#f-auditor');
  const allowed = AUDITOR_SESSION?.auditor?.name === name && [...sel.options].some(o => o.value === name);
  sel.value = allowed ? name : '';
  inp.value = allowed ? name : '';
  draftSwitch();
}
function auditorLoginModal(line){
  return new Promise(resolve => {
    const el = document.createElement('div'); el.className = 'scrim';
    el.innerHTML = `<div class="modal manage-modal" role="dialog" aria-modal="true" aria-labelledby="auditor-login-title">
      <div class="manage-modal-head"><div><h3 id="auditor-login-title">${esc(MT('auditorAuth.title'))}</h3><div class="sub" style="margin:0">${esc(MT('auditorAuth.description', {line:lineLab(line)}))}</div></div><button type="button" class="btn" data-a="close" aria-label="${esc(MT('admin.close'))}">×</button></div>
      <form id="auditor-login-form" class="manage-form">
        <div class="fld wide"><label for="auditor-password">${esc(MT('auditorAuth.employeeId'))}</label><input class="inp" id="auditor-password" name="password" type="password" autocomplete="current-password" required aria-describedby="auditor-login-error"></div>
        <p class="manage-form-error" id="auditor-login-error" role="alert" hidden></p>
        <div class="manage-form-actions"><button type="button" class="btn" data-a="close">${esc(MT('auditorAuth.cancel'))}</button><button type="submit" class="btn pri">${esc(MT('auditorAuth.signIn'))}</button></div>
      </form>
    </div>`;
    document.body.appendChild(el);
    const finish = profile => { el.remove(); resolve(profile); };
    const form = el.querySelector('#auditor-login-form');
    const passwordInput = el.querySelector('#auditor-password');
    passwordInput.focus();
    el.addEventListener('click', event => {
      if (form.dataset.submitting === 'true') return;
      if (event.target === el || event.target.closest('[data-a="close"]')) finish(null);
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const errorBox = el.querySelector('#auditor-login-error');
      const button = form.querySelector('[type="submit"]');
      form.dataset.submitting = 'true';
      button.disabled = true;
      errorBox.hidden = true;
      try {
        const profile = await window.NiseSupabase.signInAuditorByEmployeeId(form.elements.password.value);
        applyConfig(await call('getConfig'));
        if (!audsOf(line).some(auditor => auditor.name === profile.auditor.name)) {
          await window.NiseSupabase.signOut();
          throw new Error(MT('auditorAuth.lineNotAssigned', {line:lineLab(line)}));
        }
        AUDITOR_SESSION = profile;
        updateAuditorSessionUI();
        finish(profile);
      } catch (error) {
        errorBox.textContent = `${MT('auditorAuth.signInFailed')}: ${error.message || error}`;
        errorBox.hidden = false;
        form.dataset.submitting = 'false';
        button.disabled = false;
      }
    });
  });
}
async function ensureAuditorSession(line){
  try {
    const current = await window.NiseSupabase.getCurrentAuditor();
    if (current && audsOf(line).some(auditor => auditor.name === current.auditor.name)) return current;
    if (current) await window.NiseSupabase.signOut();
    AUDITOR_SESSION = null;
    updateAuditorSessionUI();
    return await auditorLoginModal(line);
  } catch (error) {
    toast(`${MT('auditorAuth.signInFailed')}: ${error.message || error}`, { assertive: true });
    return null;
  }
}
function pickLine(l, keep){
  /* ช่อง Line: แสดงไลน์ที่เลือกจากหน้าแรก (เฉพาะไลน์ใน BU เดียวกัน) */
  if (!isLineConfigured(l)) { toast(I18N.t('home.lineNotFound')); return; }
  return ensureAuditorSession(l).then(profile => {
    if (!profile) return;
    if (!audsOf(l).some(auditor => auditor.name === profile.auditor.name)) {
      toast(MT('auditorAuth.lineNotAssigned', {line:lineLab(l)}), { assertive: true });
      return;
    }
    AUDITOR_SESSION = profile;
    updateAuditorSessionUI();
    continuePickLine(l);
  }).catch(error => {
    toast(`${MT('auditorAuth.signInFailed')}: ${error.message || error}`, { assertive: true });
  });
}
function continuePickLine(l){
  const sel = $('#f-line'), ls = lineModelsForBU(buOf(l), false).map(lineModelName);
  if (![...sel.options].some(o => o.value === l) || sel.options.length !== ls.length + 1 || sel.dataset.bu !== buOf(l)) {
    const keepV = sel.value; sel.innerHTML = `<option value="">${esc(I18N.t('assessment.ui.pickLine'))}</option>` + ls.map(x => `<option value="${esc(x)}">${esc(lineLab(x))}${LINFO[x]?.leader ? ' · ' + esc(LINFO[x].leader) : ''}</option>`).join(''); sel.dataset.bu = buOf(l);
    if (ls.includes(keepV)) sel.value = keepV;
  }
  const cur = $('#f-line').value;
  if (cur !== l) { $('#f-line').value = l; $('#f-leader').value = ''; ['effT','qT','ptpT'].forEach(f => $('#k-'+f).value = ''); }
  fillLeader(); draftSwitch();
  go('assess');
}
function pickAuditor(l, name){
  ensureAuditorSession(l).then(profile => {
    if (!profile || profile.auditor.name !== name) {
      if (profile) toast(MT('auditorAuth.lineNotAssigned', {line:lineLab(l)}), { assertive: true });
      return;
    }
    AUDITOR_SESSION = profile;
    updateAuditorSessionUI();
    continuePickLine(l);
    hideWho();
  }).catch(error => {
    toast(`${MT('auditorAuth.signInFailed')}: ${error.message || error}`, { assertive: true });
  });
}
function openLineReport(line){
  setBU(buOf(line));
  $('#lr-date').value = $('#f-date').value || reportToday();
  $('#lr-line').value = line;
  go('line');
}
function bindHome(){
  const mobileMenuToggle = $('#mobile-menu-toggle');
  const hdrIn = mobileMenuToggle.closest('.hdr-in');
  const hdrTools = $('#hdr-tools');
  const setMobileMenuOpen = (open, returnFocus) => {
    mobileMenuToggle.setAttribute('aria-expanded', String(open));
    updateMobileMenuToggleLabel();
    hdrIn.classList.toggle('mobile-menu-open', open);
    if (returnFocus) mobileMenuToggle.focus();
  };
  mobileMenuToggle.addEventListener('click', () => {
    setMobileMenuOpen(mobileMenuToggle.getAttribute('aria-expanded') !== 'true');
  });
  hdrTools.addEventListener('click', e => {
    if (e.target.closest('button') && !e.target.closest('#language-toggle')) setMobileMenuOpen(false);
  });
  document.querySelector('.tabs').addEventListener('click', () => setMobileMenuOpen(false));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (mobileMenuToggle.getAttribute('aria-expanded') === 'true') { setMobileMenuOpen(false, true); return; }
    if (e.defaultPrevented || document.querySelector('.scrim')) return;
    if (PAGE === 'assess') { e.preventDefault(); $('#as-back').click(); return; }
    if ($('#h-lines').hidden) return;
    e.preventDefault();
    $('#bu-back').click();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) setMobileMenuOpen(false);
  });
  const languagePicker = $('#language-picker');
  const languageToggle = $('#language-toggle');
  const languageMenu = $('#language-menu');
  const setLanguageMenuOpen = open => {
    languageToggle.setAttribute('aria-expanded', String(open));
    languageMenu.hidden = !open;
    languagePicker.classList.toggle('open', open);
  };
  languageToggle.addEventListener('click', () => {
    setLanguageMenuOpen(languageToggle.getAttribute('aria-expanded') !== 'true');
  });
  languageMenu.addEventListener('click', e => {
    const option = e.target.closest('[data-lang]');
    if (!option) return;
    setLang(option.dataset.lang);
    setLanguageMenuOpen(false);
    languageToggle.focus();
  });
  languagePicker.addEventListener('keydown', e => {
    if (e.key === 'Escape' && languageToggle.getAttribute('aria-expanded') === 'true') {
      e.preventDefault();
      setLanguageMenuOpen(false);
      languageToggle.focus();
      return;
    }
    if (!['ArrowDown','ArrowUp','Home','End'].includes(e.key)) return;
    const options = Array.from(languageMenu.querySelectorAll('[role="menuitemradio"]'));
    if (languageToggle.getAttribute('aria-expanded') !== 'true') {
      e.preventDefault();
      setLanguageMenuOpen(true);
      const selected = options.findIndex(option => option.getAttribute('aria-checked') === 'true');
      const first = e.key === 'Home' ? 0 : e.key === 'End' || e.key === 'ArrowUp' ? options.length - 1 : selected < 0 ? 0 : selected;
      options[first].focus();
      return;
    }
    const current = options.indexOf(document.activeElement);
    if (current < 0) return;
    e.preventDefault();
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? options.length - 1 : (current + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options[next].focus();
  });
  document.addEventListener('click', e => {
    if (!languagePicker.contains(e.target)) setLanguageMenuOpen(false);
    if (!hdrIn.contains(e.target)) setMobileMenuOpen(false);
    document.querySelectorAll('.daily-weekly-line-picker[open], .period-trend-line-picker[open], .period-trend-bu-picker[open]').forEach(picker => {
      if (!picker.contains(e.target)) picker.open = false;
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const picker = document.querySelector('.daily-weekly-line-picker[open], .period-trend-line-picker[open], .period-trend-bu-picker[open]');
    if (!picker) return;
    e.preventDefault();
    picker.open = false;
    picker.querySelector('summary')?.focus();
  });
  $('#lcards').addEventListener('click', e => { const b = e.target.closest('[data-line]'); if (b) pickLine(b.dataset.line); });
  $('#bcards').addEventListener('click', e => {
    const toggle = e.target.closest('[data-bu-toggle]');
    if (toggle) {
      const b = toggle.dataset.buToggle;
      if (BU_ALL_AUDIT_LINES.has(b)) BU_ALL_AUDIT_LINES.delete(b);
      else BU_ALL_AUDIT_LINES.add(b);
      renderBUs();
      return;
    }
    const b = e.target.closest('[data-bu]');
    if (b) pickBU(b.dataset.bu);
  });
  $('#bu-back').addEventListener('click', showBU);
  $('#theme-toggle').addEventListener('click', () => {
    setTheme(THEME === 'dark' ? 'light' : 'dark');
    updateThemeToggleLabel();
  });
  $('#qr-btn').addEventListener('click', showQR);
  $('#as-back').addEventListener('click', () => { go('home'); pickBU(CUR_BU); });
  $('#blank-btn').addEventListener('click', printBlank);
}

/* =================== QR code =================== */
/* ตัวสร้าง QR ฝังอยู่ในไฟล์ (NiseQR) ไม่ต้องต่อเน็ตภายนอก */
function loadQR(){ return window.NiseQR ? Promise.resolve() : Promise.reject('ไม่พบตัวสร้าง QR'); }
function qrSvg(text){
  const q = new NiseQR.QRCode(-1, NiseQR.L.M); q.addData(text); q.make();
  const n = q.getModuleCount(), m = 4, W = n + m*2; let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c+m} ${r+m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${W} ${W}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="${W}" height="${W}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
async function showQR(){
  const el = document.createElement('div'); el.className = 'scrim qr-print';
  el.innerHTML = `<div class="modal" style="width:min(100%,760px)"><h3>QR code · NiSE Assessment</h3><div class="sub noprint" style="margin:0">ติดที่ไลน์ แล้วสแกนด้วยกล้องมือถือเพื่อเปิดหน้าประเมินของไลน์นั้นทันที</div><div id="qr-body"><div class="empty">กำลังสร้าง QR…</div></div><div class="ctl noprint" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-a="close">ปิด</button><button class="btn pri" data-a="print">พิมพ์ / บันทึก PDF</button></div></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'print') { document.body.classList.add('print-qr'); window.print(); setTimeout(()=>document.body.classList.remove('print-qr'), 1500); return; } if (a === 'close' || e.target === el) el.remove(); });
  const body = el.querySelector('#qr-body');
  if (!APP_URL) { body.innerHTML = '<div class="empty">ยังไม่มีลิงก์แอป · QR ใช้ได้เมื่อเปิดผ่านลิงก์ Web app ที่ Deploy แล้ว (…/exec)</div>'; return; }
  try { await loadQR(); } catch (err) { body.innerHTML = `<div class="empty">${esc(err)}<br><span style="word-break:break-all">${esc(APP_URL)}</span></div>`; return; }
  const logo = (document.querySelector('.logo .nyg') || {}).src || '';
  const card = (url, big, small) => `<div class="qr-card"><div class="qh">${logo ? `<img src="${logo}" alt="">` : ''}NiSE Assessment</div><div class="qr">${qrSvg(url)}</div><b>${esc(big)}</b><small>${esc(small)}</small><div class="qu">${esc(url)}</div></div>`;
  body.innerHTML = `<div class="qr-grid">${
    BL().map(l => card(APP_URL + '?line=' + encodeURIComponent(l), l, (LINFO[l]?.leader ? LINFO[l].leader + ' · ' : '') + 'สแกนเพื่อประเมิน / Scan to assess / Quét để đánh giá')).join('')
  }${CUR_BU ? card(APP_URL + '?bu=' + encodeURIComponent(CUR_BU), 'BU ' + CUR_BU, 'เลือกไลน์ของ BU / Select line') : ''}${card(APP_URL, 'หน้าเลือก BU', 'เลือกภาษาและ BU / Select BU / Chọn BU / ເລືອກ BU')}</div>`;
}

/* =================== ผลรวมไลน์ = เฉลี่ยของทุก auditor =================== */
/* 1 ผลต่อ auditor ต่อไลน์ต่อวัน (ใช้ครั้งล่าสุด) */
const perAuditor = list => [...window.NiseRules.latestPerAuditor(list).values()];
function avgAudit(g){
  const a0 = g[0], m = f => avg(g.map(f).filter(v => v != null && !isNaN(v)));
  const hit = {}, cats = {}; CATS.forEach(c => { hit[c.key] = m(x => x.hit[c.key]); cats[c.key] = m(x => x.cats[c.key]); });
  const pct = m(x => x.pct);
  return { ...a0, members: g, n: g.length, auditor: g.length + ' auditors', pct, procPct: m(x => x.procPct), proc: m(x => x.proc), hit, cats,
    effHit: m(x => x.effHit), qHit: m(x => x.qHit), ptpHit: m(x => x.ptpHit), grade: pct == null ? '' : level(pct),
    scores: ITEMS.map((_, i) => {
      const available = g.map(a=>a.scores[i]).filter(score=>score===0||score===1);
      return available.length ? available.filter(score=>score===1).length * 2 >= available.length ? 1 : 0 : null;
    }), notes: {}, photos: {},
    pendingKPI: g.some(x => x.pendingKPI), missingKPI: g.some(x => x.missingKPI) };
}
/* ผลต่อ ไลน์ต่อวัน (เฉลี่ยทุก auditor) */
function lineDays(list){
  const g = new Map(); perAuditor(list).forEach(a => { const k = a.type + '|' + a.line + '|' + a.date; if (!g.has(k)) g.set(k, []); g.get(k).push(a); });
  return [...g.values()].map(avgAudit);
}
const LINE_RESULT_BU_ORDER = ['NYG1','NYG2','NYG3','NYG4','EA','TRM'];
const lineResultBURank = line => {
  const rank = LINE_RESULT_BU_ORDER.indexOf(buOf(line).toUpperCase());
  return rank < 0 ? LINE_RESULT_BU_ORDER.length : rank;
};
const lineNumber = line => Number(line.match(/\bLine\s+(\d+)/i)?.[1] ?? Number.MAX_SAFE_INTEGER);
function sortLinesByAudit(lines, submittedLines){
  return lines.sort((a,b)=>Number(submittedLines.has(b))-Number(submittedLines.has(a)) || lineResultBURank(a)-lineResultBURank(b) || buOf(a).localeCompare(buOf(b),undefined,{numeric:true}) || lineNumber(a)-lineNumber(b) || a.localeCompare(b,undefined,{numeric:true}));
}

/* latest audit per line for a list */
function latestBy(list, keyFn){ return window.NiseRules.latestBy(list, keyFn); }
const mbar = p => `<div class="mbar"><span><i style="width:${Math.min(100,p)}%;background:${col(p)}"></i></span><b>${f1(p)}%</b></div>`;

/* =================== PAGE 2 : DAILY =================== */
const dTHF = s => I18N.formatDate(pd(s), {weekday:'long', day:'numeric', month:'short', year:'numeric'});
const scN = n => Number.isInteger(n) ? fmtInt(n) : f2(n);
const rT = (key, params) => I18N.t(key.startsWith('reports.') ? key : `reports.${key}`, params);
const reportGrade = grade => grade === 'ผ่าน' ? rT('reports.daily.pass') : grade === 'ไม่ผ่าน' ? rT('reports.daily.fail') : grade;
const DR = { tab: 'sum', byId: new Map(), groups: new Map(), lines: [] };
const DAILY_KPI_CHART_PAGE_SIZE = 5;
const DAILY_AUDITOR_KPI_PAGE_SIZE = 20;
const DAILY_REPORT_TABLE_PAGE_SIZE = 5;
const DAILY_REPORT_ISSUE_PAGE_SIZE = 1;
let dailyKpiChartPage = 0, dailyKpiChartPageKey = '', renderDailyKpiChartPage = null;
let dailyAuditorKpiPage = 0, dailyAuditorKpiPageKey = '', renderDailyAuditorKpiPage = null;
let dailyReportPageKey = '', dailyTablePage = 0, dailyIssuePage = 0;
let renderDailyTablePage = null, renderDailyIssuePage = null;
let renderDailyWeeklyChart = null;
let dailyWeeklyChartObserver = null, dailyWeeklyChartSize = '';
const PERIOD_TREND = { mode:'bu', series:[], selectedLines:new Set(), selectionScope:'', selectedBUs:new Set(), selectedBUScope:'', lineAverages:new Map(), buAverages:new Map(), lineSeries:new Map(), buSeries:new Map(), observer:null, size:'', paretoObserver:null };
const PERIOD_PARETO = { items:[] };
const periodTrendColor = bu => ({
  NYG1:'#5B84D6',
  NYG2:'#50A5AD',
  NYG3:'#C29A3A',
  NYG4:'#8772B8',
  TRM:'#D27A4C',
  EA:'#60A77A',
  CENTER:'#8190A5'
}[bu] || '#8190A5');
const periodLinePalette = ['#5B84D6','#50A5AD','#C29A3A','#8772B8','#D27A4C','#60A77A','#DE7373','#5F9DA8','#A77A59','#7E90C4','#B977A8','#7BA05B'];
const periodLineColor = index => periodLinePalette[index%periodLinePalette.length];
function miniTrendSVG(values){
  const valid = values.filter(v=>v!=null);
  if (!valid.length) return '<svg class="period-trend-mini" aria-hidden="true"></svg>';
  const min = Math.min(...valid), max = Math.max(...valid), range = Math.max(1,max-min);
  const points = values.map((v,i)=>{
    if (v==null) return null;
    const x = values.length===1 ? 30 : i*60/(values.length-1);
    const y = 14-(v-min)/range*10;
    return [x,y];
  });
  let path = '', open=false;
  points.forEach(point=>{
    if (!point) { open=false; return; }
    path += `${open?'L':'M'}${point[0].toFixed(1)} ${point[1].toFixed(1)} `;
    open=true;
  });
  const dots = points.filter(Boolean).map(point=>`<circle cx="${point[0].toFixed(1)}" cy="${point[1].toFixed(1)}" r="1.5"/>`).join('');
  return `<svg class="period-trend-mini" viewBox="0 0 60 18" aria-hidden="true"><path d="${path}"/>${dots}</svg>`;
}
const DAILY_WEEKLY_CHART_STATE = { key:'', all:true, selected:new Set() };
/* หัวข้อที่เสียคะแนนของ audit หนึ่ง: [{tp, sc, lost, fails:[ข้อความเกณฑ์], note, photo}] */
function lostTopics(a, catKey){
  return TOPICS.filter(tp => !catKey || tp.cat === catKey).map(tp => {
    const sc = topicScore(tp, a.scores) || 0, fails = ITEMS.filter(it => it.topic === tp.no && +a.scores[it.i] === 0).map(tCriterion);
    const [title, subtitle] = translatedTopic(tp);
    return { tp, title, subtitle, sc, lost: tp.points - sc, fails, note: (a.notes || {})[tp.no] || '', photo: phList((a.photos || {})[tp.no]) };
  }).filter(x => x.lost > 0.001 || x.note || x.photo.length);
}
/* ประเด็นของไลน์: รวมทุก auditor → หัวข้อ/เกณฑ์ที่มีคนให้ไม่ผ่าน */
function lineIssues(g){
  return TOPICS.map(tp => {
    const who = g.filter(a => (topicScore(tp, a.scores) || 0) < tp.points - 0.001);
    const crit = ITEMS.filter(it => it.topic === tp.no).map(it => ({ it, text:tCriterion(it), n: g.filter(a => +a.scores[it.i] === 0).length })).filter(x => x.n);
    const notes = g.filter(a => (a.notes || {})[tp.no] || phList((a.photos || {})[tp.no]).length).map(a => ({ by: a.auditorName || a.auditor, t: (a.notes || {})[tp.no] || '', photo: phList((a.photos || {})[tp.no]) }));
    const lost = avg(g.map(a => tp.points - (topicScore(tp, a.scores) || 0)));
    const [title, subtitle] = translatedTopic(tp);
    return { tp, title, subtitle, n: who.length, lost, crit, notes };
  }).filter(x => x.n).sort((a, b) => b.n - a.n || b.lost - a.lost || a.tp.no - b.tp.no);
}
const phLinks = l => phList(l).map((u, k) => {
  const label = I18N.t('assessment.ui.photoAlt', {number:k+1});
  if (isStoragePhotoReference(u)) {
    return ` <button type="button" class="report-photo-link" data-report-photo-open="${esc(u)}" data-cap="${esc(label)}">📷 ${esc(label)}</button>`;
  }
  const safeUrl = photoUrl(u);
  return safeUrl ? ` <a href="${esc(safeUrl)}" target="_blank" rel="noopener" style="color:var(--brand);white-space:nowrap">📷 ${esc(label)}</a>` : '';
}).join('');
const audLabel = a => buOf(a.line) || '';
async function renderDaily(){
  const date = $('#d-date').value || reportToday(), type = AUDIT_TYPE; REPORT_DATE = date;
  syncDateControl('d-date');
  ['#d-kpis','#d-table','#d-find'].forEach(s=>$(s).innerHTML = i18nEmpty('common.loading'));
  ['#d-table-pagination','#d-find-pagination'].forEach(s=>$(s).innerHTML = '');
  $('#d-line').innerHTML = i18nEmpty('common.loading');
  const weekFrom = monday(date), weekTo = addD(weekFrom, 6);
  let all, weekAll;
  try { [all, weekAll] = await Promise.all([audits(date, date), audits(weekFrom, weekTo)]); } catch(e) { $('#d-table').innerHTML = loadErrorEmpty(e); return; }
  const list = perAuditor(all.filter(a=>OK_TYPE(a.type) && inBU(a.line) && isReportLine(a.line)));
  const submittedLines = new Set(list.map(a=>a.line));
  const lineOrder = (a,b) => Number(submittedLines.has(b))-Number(submittedLines.has(a))||lineNumber(a)-lineNumber(b)||lineResultBURank(a)-lineResultBURank(b)||a.localeCompare(b,undefined,{numeric:true});
  const auditedLines = [...new Set(list.map(a=>a.line).filter(inBU))];
  const lines = (SHOW_ALL_AUDIT_LINES
    ? [...new Set([...configuredReportLines(), ...auditedLines])]
    : [...new Set([...BL(), ...auditedLines])]).sort(lineOrder);
  const kpiLines = lines;
  const shortLineLabel = line => line.match(/Line\s+\S+/i)?.[0] || line;
  const shortLineLabelCounts = new Map();
  kpiLines.forEach(line => {
    const label = shortLineLabel(line);
    shortLineLabelCounts.set(label, (shortLineLabelCounts.get(label) || 0) + 1);
  });
  const kpiLineLabel = line => {
    const label = shortLineLabel(line);
    return shortLineLabelCounts.get(label) > 1 && buOf(line)
      ? `${buOf(line)} ${label.replace(/^Line\s*/i, '')}`
      : label;
  };
  const groups = new Map(lines.map(l => [l, list.filter(a => a.line === l).sort((a,b)=>(b.pct??-1)-(a.pct??-1))]));
  Object.assign(DR, { date, lines, groups, byId: new Map(list.map(a=>[a.id,a])) });
  const reportPageKey = `${date}|${CUR_BU}`;
  if (dailyReportPageKey !== reportPageKey) {
    dailyReportPageKey = reportPageKey;
    dailyTablePage = 0;
    dailyIssuePage = 0;
  }
  const auditorPageKey = `${date}|${CUR_BU}`;
  if (dailyAuditorKpiPageKey !== auditorPageKey) {
    dailyAuditorKpiPageKey = auditorPageKey;
    dailyAuditorKpiPage = 0;
  }
  const auditorPageCount = Math.max(1, Math.ceil(kpiLines.length / DAILY_AUDITOR_KPI_PAGE_SIZE));
  dailyAuditorKpiPage = Math.min(dailyAuditorKpiPage, auditorPageCount - 1);
  const LA = kpiLines.map(l => groups.get(l).length ? avgAudit(groups.get(l)) : null).filter(Boolean);
  const chartPageKey = `${date}|${CUR_BU}`;
  if (dailyKpiChartPageKey !== chartPageKey) {
    dailyKpiChartPageKey = chartPageKey;
    dailyKpiChartPage = 0;
  }
  const chartPageCount = Math.max(1, Math.ceil(LA.length / DAILY_KPI_CHART_PAGE_SIZE));
  dailyKpiChartPage = Math.min(dailyKpiChartPage, chartPageCount - 1);
  const submittedLineCount = lines.reduce((count,line)=>count+(groups.get(line).length>0?1:0),0);
  const lineExtremes = lines.map(line=>{
    const scores=groups.get(line).filter(a=>a.pct!=null);
    return {line,high:scores[0],low:scores[scores.length-1]};
  }).filter(range=>range.high&&range.low);
  const extremesByLine = new Map(lineExtremes.map(range=>[range.line,range]));
  const weekDays = Array.from({length:7},(_,i)=>addD(weekFrom,i));
  const weekLineRows = lineDays(weekAll).filter(a=>OK_TYPE(a.type) && inBU(a.line) && isReportLine(a.line));
  const weeklyAuditLines = new Set(weekLineRows.map(a=>a.line));
  const weeklyAvailableLines = (SHOW_ALL_AUDIT_LINES
    ? [...weeklyAuditLines]
    : [...new Set([...BL(), ...[...weeklyAuditLines].filter(inBU)])])
    .sort((a,b)=>lineNumber(a)-lineNumber(b)||lineResultBURank(a)-lineResultBURank(b)||a.localeCompare(b,undefined,{numeric:true}));
  const weeklyKey = `${CUR_BU}|${SHOW_ALL_AUDIT_LINES}`;
  if (DAILY_WEEKLY_CHART_STATE.key !== weeklyKey) {
    DAILY_WEEKLY_CHART_STATE.key = weeklyKey;
    DAILY_WEEKLY_CHART_STATE.all = true;
    DAILY_WEEKLY_CHART_STATE.selected.clear();
  }
  [...DAILY_WEEKLY_CHART_STATE.selected].forEach(l => {
    if (!weeklyAvailableLines.includes(l)) DAILY_WEEKLY_CHART_STATE.selected.delete(l);
  });
  const weeklyByDateLine = new Map(weekLineRows.map(a=>[`${a.date}|${a.line}`,a]));
  const weeklySeries = weeklyAvailableLines.map(l=>({
    l,
    values: weekDays.map(d=>({
      date:d,
      value:d <= date ? (weeklyByDateLine.get(`${d}|${l}`)?.pct ?? null) : null
    }))
  }));
  const lineAverageChart = a => {
    const label=a.line.match(/Line\s+\S+/i)?.[0]||a.line, extremes=extremesByLine.get(a.line);
    const hasRange=extremes && extremes.low.pct!==extremes.high.pct;
    const minPct=extremes?Math.max(0,Math.min(100,extremes.low.pct)):0;
    const maxPct=extremes?Math.max(0,Math.min(100,extremes.high.pct)):0;
    const details=extremes ? (hasRange
      ? ` · ${rT('reports.daily.minimumScore', {score:f1(extremes.low.pct),auditor:extremes.low.auditor})} · ${rT('reports.daily.maximumScore', {score:f1(extremes.high.pct),auditor:extremes.high.auditor})}`
      : ` · ${rT('reports.daily.maximumScore', {score:f1(extremes.high.pct),auditor:extremes.high.auditor})}`) : '';
    const minMarker=hasRange ? `<span class="kpi-range-marker is-low" title="${esc(rT('reports.daily.minimumScore', {score:f1(extremes.low.pct),auditor:extremes.low.auditor}))}" style="left:${minPct}%"></span>` : '';
    const maxMarker=extremes ? `<span class="kpi-range-marker is-high" title="${esc(rT('reports.daily.maximumScore', {score:f1(extremes.high.pct),auditor:extremes.high.auditor}))}" style="left:${maxPct}%"></span>` : '';
    return `<div class="kpi-chart-row" role="img" aria-label="${esc(rT('reports.daily.lineAverageAria', {line:a.line,score:f1(a.pct),details}))}"><div class="kpi-chart-head"><span>${esc(label)}</span><b>${f1(a.pct)}%</b></div><div class="kpi-chart-track"><i style="width:${Math.max(0,Math.min(100,a.pct))}%;background:${col(a.pct)}"></i>${minMarker}${maxMarker}</div></div>`;
  };
  const renderAuditorKpiCard = () => {
    const start = dailyAuditorKpiPage * DAILY_AUDITOR_KPI_PAGE_SIZE;
    const pageLines = kpiLines.slice(start, start + DAILY_AUDITOR_KPI_PAGE_SIZE);
    const pager = auditorPageCount > 1 ? `<nav class="kpi-line-pagination noprint" aria-label="${esc(rT('reports.daily.auditorPagerLabel'))}">
      <div class="kpi-chart-page-controls">
        <button type="button" class="btn sm" aria-label="${esc(rT('reports.common.previous'))}" data-auditor-kpi-page="${dailyAuditorKpiPage - 1}"${dailyAuditorKpiPage === 0 ? ' disabled' : ''}><span class="daily-pager-page-full">${esc(rT('reports.common.previous'))}</span><span class="daily-pager-page-short" aria-hidden="true">&lt;</span></button>
        <span class="kpi-chart-page-number">${esc(rT('reports.common.pageOf', {current:dailyAuditorKpiPage + 1,total:auditorPageCount}))}</span>
        <button type="button" class="btn sm" aria-label="${esc(rT('reports.common.next'))}" data-auditor-kpi-page="${dailyAuditorKpiPage + 1}"${dailyAuditorKpiPage === auditorPageCount - 1 ? ' disabled' : ''}><span class="daily-pager-page-full">${esc(rT('reports.common.next'))}</span><span class="daily-pager-page-short" aria-hidden="true">&gt;</span></button>
      </div>
      <span class="kpi-line-page-info"><span class="daily-pager-range-full">${esc(rT('reports.common.showingRange', {from:start + 1,to:Math.min(start + DAILY_AUDITOR_KPI_PAGE_SIZE, kpiLines.length),total:kpiLines.length}))}</span><span class="daily-pager-range-short">${esc(rT('reports.common.showingRangeShort', {from:start + 1,to:Math.min(start + DAILY_AUDITOR_KPI_PAGE_SIZE, kpiLines.length),total:kpiLines.length}))}</span></span>
    </nav>` : '<div class="kpi-line-pagination-placeholder noprint" aria-hidden="true"></div>';
    const items = pageLines.map(l=>{
      const submitted=groups.get(l).length>0, roster=audsOf(l).length, label=kpiLineLabel(l);
      const average=submitted ? avgAudit(groups.get(l)) : null;
      const passed=average?.pct != null && average.pct >= TARGET;
      const failed=average?.pct != null && average.pct < TARGET;
      const status=passed?rT('reports.daily.pass'):failed?rT('reports.daily.fail'):rT('reports.daily.notAssessed');
      const statusClass=passed?' is-passed':failed?' is-failed':'';
      return `<span class="kpi-line${statusClass}" title="${esc(rT('reports.daily.lineStatusTitle', {line:l,status,submitted:groups.get(l).length,roster:roster||'–'}))}" aria-label="${esc(label)} · ${esc(status)}">${esc(label)}${passed?'<span class="kpi-line-pass" aria-hidden="true">🏆</span>':''}</span>`;
    }).join('');
    return `<div class="kpi" id="auditor-results-kpi"><div class="l">${esc(rT('reports.daily.submittedLines'))}</div><div class="v">${submittedLineCount}<span style="font-size:16px;color:var(--muted)"> / ${lines.length || '–'}</span></div><div class="kpi-lines">${items}</div>${pager}</div>`;
  };
  renderDailyAuditorKpiPage = () => {
    const card = $('#auditor-results-kpi');
    if (card) card.outerHTML = renderAuditorKpiCard();
  };
  const renderLineAverageCard = () => {
    const start = dailyKpiChartPage * DAILY_KPI_CHART_PAGE_SIZE;
    const pageLines = LA.slice(start, start + DAILY_KPI_CHART_PAGE_SIZE);
    const pager = chartPageCount > 1 ? `<nav class="kpi-chart-pagination noprint" aria-label="${esc(rT('reports.daily.chartPagerLabel'))}">
      <span>${esc(rT('reports.common.showingRange', {from:start + 1,to:Math.min(start + DAILY_KPI_CHART_PAGE_SIZE, LA.length),total:LA.length}))}</span>
      <div class="kpi-chart-page-controls">
        <button type="button" class="btn sm" data-daily-chart-page="${dailyKpiChartPage - 1}"${dailyKpiChartPage === 0 ? ' disabled' : ''}>${esc(rT('reports.common.previous'))}</button>
        <span class="kpi-chart-page-number">${esc(rT('reports.common.pageOf', {current:dailyKpiChartPage + 1,total:chartPageCount}))}</span>
        <button type="button" class="btn sm" data-daily-chart-page="${dailyKpiChartPage + 1}"${dailyKpiChartPage === chartPageCount - 1 ? ' disabled' : ''}>${esc(rT('reports.common.next'))}</button>
      </div>
    </nav>` : '<div class="kpi-chart-pagination-placeholder noprint" aria-hidden="true"></div>';
    return `<div class="kpi" id="daily-line-kpi"><div class="l">${esc(rT('reports.daily.lineAverage'))}</div><div class="kpi-chart">${pageLines.length ? pageLines.map(lineAverageChart).join('') : '–'}</div>${pager}</div>`;
  };
  renderDailyKpiChartPage = () => {
    const card = $('#daily-line-kpi');
    if (card) card.outerHTML = renderLineAverageCard();
  };
  $('#d-kpis').innerHTML = `
    ${renderAuditorKpiCard()}
    ${renderLineAverageCard()}
    <div class="kpi daily-weekly-kpi" id="daily-weekly-kpi">
      <div class="daily-weekly-head"><div><div class="l">${esc(rT('reports.daily.weeklyTrend'))}</div></div>
      <details class="daily-weekly-line-picker"><summary data-daily-week-label>${esc(rT('reports.common.allLines'))}</summary><div class="daily-weekly-line-menu">
        <label><input type="checkbox" data-daily-week-all>${esc(rT('reports.common.allLines'))}</label>
        ${weeklyAvailableLines.map(l=>{
          const series = weeklySeries.find(x=>x.l===l)?.values.map(v=>v.value) || [];
          return `<label><input type="checkbox" data-daily-week-line="${esc(l)}"><span>${esc(l)}</span>${miniTrendSVG(series)}</label>`;
        }).join('')}
      </div></details></div>
      <div class="daily-weekly-chart" id="daily-weekly-chart"></div>
    </div>`;
  renderDailyWeeklyChart = () => {
    const chart = $('#daily-weekly-chart');
    if (!chart) return;
    const selected = DAILY_WEEKLY_CHART_STATE.all
      ? weeklySeries
      : weeklySeries.filter(x=>DAILY_WEEKLY_CHART_STATE.selected.has(x.l));
    chart.innerHTML = selected.length ? dailyWeeklyLineSVG(selected, weekDays, chart.clientWidth, chart.clientHeight) : `<div class="empty">${esc(rT('reports.daily.chooseLinesToShow'))}</div>`;
    const allCheckbox = $('#daily-weekly-kpi [data-daily-week-all]');
    if (allCheckbox) allCheckbox.checked = DAILY_WEEKLY_CHART_STATE.all;
    $('#daily-weekly-kpi').querySelectorAll('[data-daily-week-line]').forEach(input => {
      input.checked = !DAILY_WEEKLY_CHART_STATE.all && DAILY_WEEKLY_CHART_STATE.selected.has(input.dataset.dailyWeekLine);
    });
    const label = $('#daily-weekly-kpi [data-daily-week-label]');
    if (label) {
      const selectedNames = [...DAILY_WEEKLY_CHART_STATE.selected];
      label.textContent = DAILY_WEEKLY_CHART_STATE.all
        ? rT('reports.common.allLines')
        : selectedNames.length
          ? selectedNames.map(l=>lineLab(l)).join(', ')
            : rT('reports.common.chooseLines');
    }
  };
  renderDailyWeeklyChart();
  if (dailyWeeklyChartObserver) dailyWeeklyChartObserver.disconnect();
  dailyWeeklyChartSize = '';
  if ('ResizeObserver' in window) {
    dailyWeeklyChartObserver = new ResizeObserver(entries => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const size = `${Math.round(rect.width)}x${Math.round(rect.height)}`;
      if (size === dailyWeeklyChartSize) return;
      dailyWeeklyChartSize = size;
      if (renderDailyWeeklyChart) renderDailyWeeklyChart();
    });
    dailyWeeklyChartObserver.observe($('#daily-weekly-chart'));
  }

  const hc = (v, b) => v==null ? '<td class="n"><span class="cell c-none">–</span></td>' : `<td class="n"><span class="cell ${cls(v)}" ${b?'style="font-weight:700"':''}>${fmtInt(Math.round(v))}%</span></td>`;
  const head = `<tr><th>${esc(rT('reports.daily.lineAuditor'))}</th>${CATS.map(c=>`<th class="n" style="color:${c.color}" title="${esc(rT('reports.daily.categoryWeightTitle', {category:tCat(c)[0],weight:c.w}))}">${c.key}</th>`).join('')}<th class="n">${esc(rT('reports.daily.process'))}</th><th class="n">${esc(rT('reports.daily.efficiency'))}</th><th class="n">${esc(rT('reports.daily.quality'))}</th><th class="n">PTP</th><th>${esc(rT('reports.daily.total'))}</th><th class="n">${esc(rT('reports.daily.result'))}</th></tr>`;
  const tablePageCount = Math.max(1, Math.ceil(lines.length / DAILY_REPORT_TABLE_PAGE_SIZE));
  dailyTablePage = Math.min(dailyTablePage, tablePageCount - 1);
  const dailyPager = (page, pageCount, pageSize, total, attribute, label) => {
    if (pageCount <= 1) return '';
    const rangeParams = {from:fmtInt(page * pageSize + 1),to:fmtInt(Math.min((page + 1) * pageSize, total)),total:fmtInt(total)};
    return `<nav class="kpi-chart-pagination noprint" aria-label="${esc(label)}"><span class="daily-pager-range"><span class="daily-pager-range-full">${esc(rT('reports.common.showingRange', rangeParams))}</span><span class="daily-pager-range-short">${esc(rT('reports.common.showingRangeShort', rangeParams))}</span></span><div class="kpi-chart-page-controls"><button type="button" class="btn sm" aria-label="${esc(rT('reports.common.previous'))}" ${attribute}="${page - 1}"${page === 0 ? ' disabled' : ''}><span class="daily-pager-page-full">${esc(rT('reports.common.previous'))}</span><span class="daily-pager-page-short" aria-hidden="true">&lt;</span></button><span class="kpi-chart-page-number">${esc(rT('reports.common.pageOf', {current:page + 1,total:pageCount}))}</span><button type="button" class="btn sm" aria-label="${esc(rT('reports.common.next'))}" ${attribute}="${page + 1}"${page === pageCount - 1 ? ' disabled' : ''}><span class="daily-pager-page-full">${esc(rT('reports.common.next'))}</span><span class="daily-pager-page-short" aria-hidden="true">&gt;</span></button></div></nav>`;
  };
  renderDailyTablePage = allPages => {
    const start = dailyTablePage * DAILY_REPORT_TABLE_PAGE_SIZE;
    const pageLines = allPages ? lines : lines.slice(start, start + DAILY_REPORT_TABLE_PAGE_SIZE);
    let body = '';
    pageLines.forEach(l => {
      const g = groups.get(l), A = g.length ? avgAudit(g) : null, roster = audsOf(l);
      const lineParts = l.match(/^(.*?)\s+(Line\s+\S+)$/i), displayLine = lineParts ? `${esc(lineParts[1])}<br><span style="font-weight:400">${esc(lineParts[2])}</span>` : esc(l);
      body += A ? `<tr class="lrow"><td><b>${displayLine}</b></td>${CATS.map(c=>hc(A.hit[c.key], 1)).join('')}<td class="n"><span class="dtab-process-score">${f1(A.procPct)}%</span></td>${hc(A.effHit,1)}${hc(A.qHit,1)}${hc(A.ptpHit,1)}<td>${mbar(A.pct)}</td><td class="n"><span class="lvl lvl-${A.grade}">${esc(reportGrade(A.grade))}</span></td></tr>`
            : `<tr class="lrow"><td><b>${displayLine}</b></td>${CATS.map(()=>hc(null)).join('')}<td class="n">–</td>${hc(null)}${hc(null)}${hc(null)}<td></td><td class="n"></td></tr>`;
      g.forEach(a => {
        const auditorName = String(a.auditorName || '').trim(), parts = auditorName.split(/\s+/);
        const displayAuditor = auditorName && parts.length > 1 ? `${parts[0]} ...` : auditorName || '–';
        body += `<tr class="arow"><td><button type="button" class="dline" data-da="${esc(a.id)}" title="${esc(auditorName)}">${esc(displayAuditor)}</button></td>${CATS.map(c=>`<td class="n"><button type="button" class="dcell" data-da="${esc(a.id)}" data-dc="${c.key}" title="${esc(rT('reports.daily.failedCriteriaTitle', {category:tCat(c)[0],score:scN(a.cats[c.key]),max:c.max}))}"><span class="cell ${cls(a.hit[c.key])}">${fmtInt(Math.round(a.hit[c.key]))}%</span></button></td>`).join('')}<td class="n"><span class="dtab-process-score">${f1(a.procPct)}%</span></td>${hc(a.effHit)}${hc(a.qHit)}${hc(a.ptpHit)}<td>${a.pct!=null?mbar(a.pct):'–'}${a.pendingKPI?`<span class="tag" style="background:#fff5d1;color:#7a5600">${esc(rT('reports.daily.pendingActual'))}</span>`:''}</td><td class="n">${a.grade?`<span class="lvl lvl-${a.grade}">${esc(reportGrade(a.grade))}</span>`:''}</td></tr>`;
      });
      roster.filter(r => !g.some(a => a.auditor.trim().toLowerCase() === r.name.toLowerCase())).forEach(r => {
        const parts = r.name.trim().split(/\s+/), displayName = parts.length > 1 ? `${parts[0]} ...` : r.name;
        body += `<tr class="arow off"><td><span class="dline off" title="${esc(r.name)}">${esc(displayName)}</span></td><td colspan="${CATS.length+5}" style="color:var(--muted);font-size:12.5px">${esc(rT('reports.daily.notSubmitted'))}</td><td class="n"></td></tr>`;
      });
    });
    $('#d-table').innerHTML = `<table class="dtab">${head}<tbody>${body}</tbody></table>`;
    $('#d-table-pagination').innerHTML = allPages ? '' : dailyPager(dailyTablePage, tablePageCount, DAILY_REPORT_TABLE_PAGE_SIZE, lines.length, 'data-daily-table-page', rT('reports.daily.tablePagerLabel'));
  };
  renderDailyTablePage(false);

   
  const blocks = lines.filter(l => groups.get(l).length).map(l => {
    const g = groups.get(l), iss = lineIssues(g);
    return `<div class="fx-l"><h3>${esc(l)} <small>${esc(rT('reports.daily.auditorCount', {count:g.length}))} · ${esc(rT('reports.daily.failedTopicsCount', {count:iss.length}))}</small></h3>${iss.length ? `<div class="fx">${iss.map((x,xi)=>(xi===8?'</div><details class="fx-more"><summary>'+esc(rT('reports.daily.moreTopics', {count:iss.length-8}))+'</summary><div class="fx">':'')+`<div class="fx-i"><span class="dot" style="background:${CAT[x.tp.cat].color}"></span><div style="min-width:0;flex:1"><div class="fx-m">${x.tp.code} · ${esc(x.tp.cat)} · <b style="color:var(--bad)">${esc(rT('reports.daily.failedByAuditors', {failed:x.n,total:g.length}))}</b></div><div class="fx-t">${esc(x.subtitle)} · ${esc(x.title)}</div>${x.crit.map(c=>`<div class="x"><span>${esc(c.text)} <b style="color:var(--bad)">(${c.n})</b></span></div>`).join('')}${x.notes.map(n=>`<div class="fx-n">${esc(n.by)}: ${esc(n.t)}${phLinks(n.photo)}</div>`).join('')}</div></div>`).join('')}</div>${iss.length>8?'</details>':''}` : `<div class="empty">${esc(rT('reports.daily.everyonePassed'))}</div>`}</div>`;
  });
  const issuePageCount = Math.max(1, Math.ceil(blocks.length / DAILY_REPORT_ISSUE_PAGE_SIZE));
  dailyIssuePage = Math.min(dailyIssuePage, issuePageCount - 1);
  renderDailyIssuePage = allPages => {
    const start = dailyIssuePage * DAILY_REPORT_ISSUE_PAGE_SIZE;
    const pageBlocks = allPages ? blocks : blocks.slice(start, start + DAILY_REPORT_ISSUE_PAGE_SIZE);
    $('#d-find').innerHTML = pageBlocks.length ? pageBlocks.join('') : `<div class="empty">${esc(rT('reports.daily.noResultsToday'))}</div>`;
    $('#d-find-pagination').innerHTML = allPages ? '' : dailyPager(dailyIssuePage, issuePageCount, DAILY_REPORT_ISSUE_PAGE_SIZE, blocks.length, 'data-daily-issue-page', rT('reports.daily.issuesPagerLabel'));
  };
  renderDailyIssuePage(false);
  renderDailyLines();
}
/* แท็บ รายไลน์ · ใส่ Actual (ใส่ครั้งเดียว ใช้กับทุก auditor ของไลน์) */
function renderDailyLines(){
  const { date, groups, lines } = DR, open = false;
  const kv = v => v === '' || v == null ? '–' : esc(v);
  $('#d-line').innerHTML = `<p class="note" style="margin:0 0 12px">${esc(rT(open ? 'reports.daily.actualOpen' : 'reports.daily.actualLocked'))}</p><div class="lc-grid">${
    lines.map(l => { const g = groups.get(l), info = LINFO[l] || {}, A = g.length ? avgAudit(g) : null;
      const head = `<div class="lc-h">${avatar(l)}<div><b>${esc(l)}</b><small>${esc(info.leader || '')} · ${esc(rT('reports.daily.auditRecords', {count:g.length}))}</small></div>${A ? `<div class="tot"><div style="color:${col(A.pct)}">${f1(A.pct)}%</div><span class="lvl lvl-${A.grade}">${esc(reportGrade(A.grade))}</span></div>` : ''}</div>`;
      if (!A) return `<div class="lc">${head}<div class="empty" style="padding:12px">${esc(rT('reports.daily.notInspected'))}</div></div>`;
      const k = g[0].k, row = (n, t, ac, h) => `<tr><th>${n}</th><td class="n">${kv(t)}</td><td class="n">${kv(ac)}</td><td class="n">${h==null?'–':`<span class="cell ${cls(h)}">${Math.round(h)}%</span>`}</td></tr>`;
      return `<div class="lc">${head}<table><thead><tr><th>${esc(rT('reports.daily.resultKPI'))}</th><th class="n">${esc(rT('reports.daily.target'))}</th><th class="n">${esc(rT('reports.daily.actual'))}</th><th class="n">${esc(rT('reports.daily.hitRate'))}</th></tr></thead><tbody>${row(rT('reports.daily.efficiency'),k.effT,k.effA,A.effHit)}${row(rT('reports.daily.quality'),k.qT,k.qA,A.qHit)}${row('PTP',k.ptpT,k.ptpA,A.ptpHit)}<tr><th>${esc(rT('reports.daily.processAverage'))}</th><td class="n">${PROC_MAX}</td><td class="n">${f1(A.proc)}</td><td class="n"><span class="cell ${cls(A.procPct)}">${Math.round(A.procPct)}%</span></td></tr></tbody></table><div class="acts">${open?`<button type="button" class="btn pri sm" data-kpil="${esc(l)}">${esc(rT('reports.daily.editLineActual'))}</button>`:''}<button type="button" class="btn sm" data-lr="${esc(l)}">${esc(rT('reports.daily.viewLineResult'))}</button></div></div>`;
    }).join('')
  }</div>`;
}
/* หน้าต่างรายละเอียดของ auditor หนึ่งคน (catKey = null → ทุกหมวด) */
function drModal(id, catKey, returnFocus = document.activeElement){
  const a = DR.byId.get(id); if (!a) return;
  document.querySelectorAll('.scrim.dmw').forEach(x=>x.remove());
  const nFail = a.scores.filter(v=>+v===0).length;
  const cats = catKey ? [CAT[catKey]] : CATS;
  const body = cats.map(c => {
    const rows = lostTopics(a, c.key), nf = ITEMS.filter(it=>it.cat===c.key && +a.scores[it.i]===0).length;
    return `<div class="dm-sec" style="--sc:${c.color}"><div class="dm-band"><b>${esc(tCat(c)[0])} · ${c.w}%</b><span><em>${esc(rT('reports.daily.scorePercent', {score:f1(a.hit[c.key])}))}</em>${nf?`<em>${esc(rT('reports.daily.failedCriteria', {count:nf}))}</em>`:`<em>${esc(rT('reports.daily.passedAll'))}</em>`}</span></div>${
      rows.length ? rows.map(x=>`<div class="dm-row"><div class="dm-t"><b>${x.tp.code} ${esc(x.title)}</b><small>${esc(x.subtitle)}</small><span class="sc ${cls(x.sc/x.tp.points*100)}">${scN(Math.round(x.sc*100)/100)} / ${x.tp.points}</span></div><div class="dm-d">${x.fails.map(t=>`<div class="x"><span>${esc(t)}</span></div>`).join('')}${x.note?`<div class="fd">${esc(rT('reports.daily.findings'))}: ${esc(x.note)}</div>`:(x.fails.length?`<div class="fd">${esc(rT('reports.daily.findings'))}: –</div>`:'')}${x.photo.length?`<div class="fd">${phLinks(x.photo)}</div>`:''}</div></div>`).join('')
      : `<div class="dm-ok">✓ ${esc(rT('reports.daily.passedCategory'))}</div>`}</div>`;
  }).join('');
  const el = document.createElement('div'); el.className = 'scrim dmw';
  el.dataset.auditId = id;
  if (catKey) el.dataset.category = catKey;
  el.innerHTML = `<div class="modal dm" role="dialog" aria-modal="true" aria-label="${esc(`${a.line} · ${a.auditor} · ${rT('reports.daily.findings')}`)}"><div class="dm-h"><div><h3>${esc(a.line)} · ${esc(a.auditor)} · ${esc(catKey ? tCat(CAT[catKey])[0] : rT('reports.daily.allCategories'))}</h3><div class="sub" style="margin:0">${dTHF(a.date)} · ${esc(audLabel(a))} · ${esc(I18N.t('assessment.ui.total'))} ${a.pct!=null?f1(a.pct)+'%':'–'} · ${esc(rT('reports.daily.process'))} ${scN(Math.round(a.proc*100)/100)}/${PROC_MAX} · ${esc(rT('reports.daily.failedCriteria', {count:nFail}))}</div></div><div class="ctl">${catKey?`<button class="btn" data-a="all">${esc(rT('reports.daily.viewAllCategories'))}</button>`:''}<button class="btn" data-a="close">${esc(rT('reports.daily.closeDetails'))}</button></div></div>${body}</div>`;
  document.body.appendChild(el);
  const close = (restoreFocus = true) => { el.remove(); document.removeEventListener('keydown', onKey); if (restoreFocus && returnFocus?.isConnected) returnFocus.focus(); };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  el.addEventListener('click', e => { const act = e.target.closest('[data-a]')?.dataset.a; if (act === 'all') { close(false); drModal(id, null, returnFocus); return; } if (act === 'close' || e.target === el) close(); });
  document.addEventListener('keydown', onKey);
  el.querySelector('[data-a="close"]').focus();
}

/* =================== PAGE : LINE RESULT (สไลด์ 16:9) =================== */
const LR = { date: '', sel: '' };
function lrSlide(l, g, date, rec){
  const A = avgAudit(g), roster = audsOf(l), mi = lineMeta(l);
  const rate = ITEMS.map((_, i) => g.filter(a => +a.scores[i] === 1).length / g.length);
  const fixed = rec ? Object.keys(rec.items || {}).filter(i => rec.items[i] && rate[i] < 1) : [];
  const IM = rec && (fixed.length || hasKA(rec.kAfter)) ? impCompute(A, rate, rec.items, lineK(g), rec.kAfter) : null;    
  const logo = (document.querySelector('.logo .nyg') || {}).src || '';
  const score = IM ? IM.total : A.pct, pass = score >= TARGET, pc = col(score);
  const vals = g.map(a => a.pct).filter(v => v != null), lo = Math.min(...vals), hi = Math.max(...vals);
  const kp = (n, v, v2) => `<div class="sk"><span>${n}</span>${v2 != null && Math.abs(v2 - (v ?? -999)) > 0.05 ? `<b style="color:#7a8698;font-size:15px">${v == null ? '–' : f1(v) + '%'} → </b><b style="color:${col(v2)}">${f1(v2)}%</b>` : `<b style="color:${v==null?'#7a8698':col(v)}">${v==null?'–':f1(v)+'%'}</b>`}</div>`;
  const cname = c => esc(tCat(c)[0]);
  const bars = CATS.map(c => { const v = A.hit[c.key] ?? 0, v2 = IM ? IM.hit[c.key] : null;
    return `<div class="sb2"><div class="sl"><b style="color:${c.color}">${c.key}</b><span>${cname(c)}</span><em>${c.w}%</em></div><div class="st2">${IM ? `<i style="width:${Math.min(100,v2)}%;background:${c.color};opacity:.35"></i>` : ''}<i style="width:${Math.max(0,Math.min(100,v))}%;background:${c.color}"></i><u></u></div><b class="sv" style="color:${col(IM ? v2 : v)}">${IM && v2 - v > 0.05 ? `<small style="color:#7a8698;font-weight:500">${Math.round(v)}→</small>${f1(v2)}%` : f1(v) + '%'}</b></div>`; }).join('');
  const rows = g.map(a => `<tr><td>${esc(a.auditor)}</td><td>${esc(audLabel(a))}</td><td class="n">${f1(a.procPct)}%</td><td class="n" style="color:${col(a.pct)};font-weight:700">${f1(a.pct)}%</td><td class="n"><span class="pl ${a.pct>=TARGET?'ok':'ng'}">${esc(a.pct>=TARGET?rT('reports.line.pass'):rT('reports.line.fail'))}</span></td></tr>`).join('')
    + roster.filter(r => !g.some(a => a.auditor.trim().toLowerCase() === r.name.toLowerCase())).map(r => `<tr class="off"><td>${esc(r.name)}</td><td>${esc(r.bu)}</td><td class="n" colspan="3">${esc(rT('reports.line.notSubmitted'))}</td></tr>`).join('');
  const tName = no => tTopic(no, TOPIC[no].t, TOPIC[no].sub, ITEMS.filter(it=>it.topic===no).map(it=>it.t));
  let bottom;
  if (IM) {    
    const gains = TOPICS.map(tp => ({ tp, b: avg(rate.slice(tp.first, tp.first+tp.n)) * tp.points, a: avg(IM.v.slice(tp.first, tp.first+tp.n)) * tp.points, n: fixed.filter(i => ITEMS[i].topic === tp.no).length }))
      .filter(x => x.a - x.b > 0.001).sort((x, y) => (y.a - y.b) - (x.a - x.b));
    const left = ITEMS.filter((_, i) => IM.v[i] < 1).length;
    bottom = `<h4>${esc(rT('reports.line.improvementSummary'))} <small>(${esc(rT('reports.line.criteriaFixedInTopics', {criteria:fixed.length,topics:gains.length,open:left}))}${hasKA(rec.kAfter) ? ' · ' + esc(rT('reports.line.kpiActualUpdated')) : ''})</small></h4><div class="s-ig">${gains.length ? '' : `<div class="si"><div><b>${esc(rT('reports.line.improvementActualImproved'))}</b><small>${esc(rT('reports.line.noChecklistChanges'))}</small></div></div>`}${gains.slice(0, 6).map(x => { const [t, sub] = tName(x.tp.no); return `<div class="si"><span class="sn" style="background:${CAT[x.tp.cat].color}">+${f2(x.a - x.b)}</span><div><b>${x.tp.code} · ${esc(sub)}</b><small>${esc(t)} · ${f2(x.b)} → ${f2(x.a)} / ${x.tp.points}</small></div></div>`; }).join('')}</div>`;
  } else {
    const iss = lineIssues(g).slice(0, 6);
    bottom = `<h4>${esc(rT('reports.line.topIssues'))} <small>${esc(rT('reports.line.failedAuditors'))}</small></h4><div class="s-ig">${iss.length ? iss.map(x => { const [t, sub] = tName(x.tp.no); return `<div class="si"><span class="sn" style="background:${CAT[x.tp.cat].color}">${x.n}/${g.length}</span><div><b>${x.tp.code} · ${esc(sub)}</b><small>${esc(t)}</small></div></div>`; }).join('') : `<div class="si"><div><b>${esc(rT('reports.line.allAuditorsPassed'))}</b></div></div>`}</div>`;
  }
  const outcome = pass ? rT('reports.line.pass') : rT('reports.line.fail');
  const head = IM
    ? `<small>${esc(rT('reports.line.beforeAfterImprovement'))}</small>
       <div class="ba"><span>${f1(A.pct)}%</span><i>→</i></div>
       <div class="big" style="color:${pc}">${f1(score)}<span>%</span></div>
       <span class="pl big2 ${pass?'ok':'ng'}">${esc(outcome)}</span> <span class="gain" style="${score < A.pct ? 'color:#C62828' : ''}">${score >= A.pct ? '▲ +' : '▼ '}${esc(rT('reports.line.scorePoints', {score:f1(Math.abs(score - A.pct))}))}</span>`
    : `<small>${esc(rT('reports.line.lineScoreAverage', {count:g.length}))}</small>
       <div class="big" style="color:${pc}">${f1(A.pct)}<span>%</span></div>
       <span class="pl big2 ${pass?'ok':'ng'}">${esc(outcome)}</span> <span class="tg2">${esc(rT('reports.line.target', {target:TARGET}))}</span>`;
  return `<div class="sl-wrap" data-line="${esc(l)}"><div class="slide">
    <div class="s-top"><div class="s-brand">${logo?`<img src="${logo}" alt="">`:''}<div><small>NiSE Assessment · ${esc(rT('reports.line.title'))}${IM ? ' · ' + esc(rT('reports.line.beforeAfterImprovement')) : ''}</small><b>${esc(l.toUpperCase())}</b></div></div>
      <div class="s-meta"><b>${esc(dmyFull(date))}</b><span>${[mi.so && rT('reports.line.so') + ' ' + mi.so, mi.product && rT('reports.line.product') + ': ' + mi.product, mi.style && rT('reports.line.style') + ': ' + mi.style].filter(Boolean).map(esc).join(' · ')}</span></div></div>
    <div class="s-body">
      <div class="s-score">${head}
        <div class="s-kp">${kp(rT('reports.line.processAudit'), A.procPct, IM ? IM.procPct : null)}${kp(rT('reports.line.efficiency'), A.effHit, IM ? IM.kh.eff : null)}${kp(rT('reports.line.quality'), A.qHit, IM ? IM.kh.q : null)}${kp(rT('reports.line.ptp'), A.ptpHit, IM ? IM.kh.ptp : null)}</div>
        <div class="s-rng">${esc(rT('reports.line.auditorRange'))} <b>${f1(lo)}% – ${f1(hi)}%</b> · ${esc(rT('reports.line.spread', {score:f1(hi-lo)}))}<br>${esc(rT('reports.line.submitted'))} <b>${g.length}${roster.length?' / '+roster.length:''}</b> ${esc(rT('reports.line.auditors'))}${IM ? ` · ${esc(rT('reports.line.target', {target:TARGET}))}` : ''}</div>
      </div>
      <div class="s-cats"><h4>${esc(rT('reports.line.scoreByCategory'))} <small>${esc(IM ? rT('reports.line.categoryBeforeAfterHint', {target:TARGET}) : rT('reports.line.averageDashedTarget', {target:TARGET}))}</small></h4>${bars}</div>
      <div class="s-auds"><h4>${esc(rT('reports.line.auditorResults'))} <small>${esc(rT('reports.line.beforeImprovement'))}</small></h4><table><thead><tr><th>${esc(rT('reports.line.auditors'))}</th><th>BU</th><th class="n">${esc(rT('reports.line.process'))}</th><th class="n">${esc(rT('reports.line.total'))}</th><th class="n">${esc(rT('reports.line.result'))}</th></tr></thead><tbody>${rows}</tbody></table></div>
    </div>
    <div class="s-iss">${bottom}</div>
    <div class="s-foot"><span>${mi.facil ? esc(rT('reports.line.shopfloorFacilitators')) + ': <b>' + esc(mi.facil) + '</b>' : ''}</span><span>${esc(rT('reports.line.totalFormula', {time:I18N.formatDate(new Date(), {dateStyle:'short',timeStyle:'short'})}))}</span></div>
  </div></div>`;
}
 
function lineStat(l, g, rec){
  const A = avgAudit(g), rate = ITEMS.map((_, i) => g.filter(a => +a.scores[i] === 1).length / g.length);
  const fixed = rec ? Object.keys(rec.items || {}).filter(i => rec.items[i] && rate[i] < 1) : [];
  const IM = rec && (fixed.length || hasKA(rec.kAfter)) ? impCompute(A, rate, rec.items, lineK(g), rec.kAfter) : null;
  const after = IM ? IM.total : A.pct;
  return { l, g, A, IM, fixed: fixed.length, open: rate.filter(x => x < 1).length - fixed.length, before: A.pct, after, mi: lineMeta(l), n: g.length, roster: audsOf(l).length };
}
function summarySlide(stats, date){
  const LC = ['#1A4593', '#B5531C', '#2E7D4E', '#5A3EA0'];
  const logo = (document.querySelector('.logo .nyg') || {}).src || '';
  const vs = (b, a) => a != null && Math.abs(a - (b ?? -999)) > 0.05 ? `<span class="b4">${b == null ? '–' : f1(b) + '%'}</span><i>→</i><b style="color:${col(a)}">${f1(a)}%</b>` : `<b style="color:${b==null?'#7a8698':col(b)}">${b==null?'–':f1(b)+'%'}</b>`;
  const card = (s2, k) => { const pass = s2.after >= TARGET, d = s2.after - s2.before, imp = !!s2.IM;
    return `<div class="sm-card" style="--lc:${LC[k % LC.length]}"><div class="sm-h"><b>${esc(s2.l.toUpperCase())}</b><span>${[s2.mi.product, s2.mi.style && 'Style ' + s2.mi.style].filter(Boolean).map(esc).join(' · ')}</span><span>${s2.n}${s2.roster ? '/' + s2.roster : ''} auditors</span></div>
      <div class="sm-sc"><small>${imp ? 'BEFORE → AFTER IMPROVEMENT' : 'LINE SCORE'}</small>${imp ? `<div class="sm-b4">${f1(s2.before)}% <i>→</i></div>` : ''}<div class="sm-big" style="color:${col(s2.after)}">${f1(s2.after)}<span>%</span></div>
        <div><span class="pl big2 ${pass ? 'ok' : 'ng'}">${pass ? 'PASS' : 'FAIL'}</span>${imp ? ` <span class="gain" style="${d < 0 ? 'color:#C62828' : ''}">${d >= 0 ? '▲ +' : '▼ '}${f1(d)} pts</span>` : ''}</div>
        <div class="sm-tb"><i style="width:${Math.min(100, s2.before)}%"></i>${imp ? `<i class="af" style="width:${Math.min(100, s2.after)}%"></i>` : ''}<u></u></div></div>
      <table class="sm-k"><tbody>
        <tr><th>Process audit</th><td>${vs(s2.A.procPct, s2.IM ? s2.IM.procPct : null)}</td></tr>
        <tr><th>Efficiency</th><td>${vs(s2.A.effHit, s2.IM ? s2.IM.kh.eff : null)}</td></tr>
        <tr><th>Quality</th><td>${vs(s2.A.qHit, s2.IM ? s2.IM.kh.q : null)}</td></tr>
        <tr><th>PTP</th><td>${vs(s2.A.ptpHit, s2.IM ? s2.IM.kh.ptp : null)}</td></tr>
        <tr><th>Criteria fixed</th><td><b>${s2.fixed}</b> <span class="b4">· ${s2.open} still open</span></td></tr></tbody></table>
    </div>`; };
  const cname = c => esc(tCat(c)[0]);
  const rows = CATS.map(c => `<div class="sm-cr"><div class="sm-cl"><b style="color:${c.color}">${c.key}</b><span>${cname(c)}</span></div>${stats.map((s2, k) => { const b = s2.A.hit[c.key] ?? 0, a = s2.IM ? s2.IM.hit[c.key] : b;
      return `<div class="sm-bar" style="--lc:${LC[k % LC.length]}"><div class="st2">${a - b > 0.05 ? `<i style="width:${Math.min(100,a)}%;background:var(--lc);opacity:.35"></i>` : ''}<i style="width:${Math.min(100,b)}%;background:var(--lc)"></i><u></u></div><b style="color:${col(a)}">${a - b > 0.05 ? `<small>${Math.round(b)}→</small>` : ''}${Math.round(a)}%</b></div>`; }).join('')}</div>`).join('');
  const best = stats.slice().sort((a, b) => (b.after - b.before) - (a.after - a.before))[0];
  return `<div class="sl-wrap" data-line="Summary"><div class="slide sm">
    <div class="s-top"><div class="s-brand">${logo ? `<img src="${logo}" alt="">` : ''}<div><small>NiSE Assessment · Workshop Summary · Before vs After Improvement</small><b>${stats.map(s2 => esc(s2.l.toUpperCase())).join(' <span style="opacity:.6;font-size:24px">vs</span> ')}</b></div></div>
      <div class="s-meta"><b>${esc(dmyFull(date))}</b><span>${stats.reduce((t, s2) => t + s2.n, 0)} auditors · ${stats.reduce((t, s2) => t + s2.fixed, 0)} criteria fixed</span></div></div>
    <div class="sm-body">
      ${card(stats[0], 0)}
      <div class="sm-mid"><h4>Score by category <small>(faded = after improvement · dashed = ${TARGET}%)</small></h4>
        <div class="sm-lg">${stats.map((s2, k) => `<span><i style="background:${LC[k % LC.length]}"></i>${esc(s2.l)}</span>`).join('')}</div>${rows}</div>
      ${stats[1] ? card(stats[1], 1) : ''}
    </div>
    <div class="s-foot"><span>${stats.map(s2 => s2.mi.facil ? `${esc(s2.l)}: <b>${esc(s2.mi.facil)}</b>` : '').filter(Boolean).join(' · ')}</span><span>${best && best.IM ? `Biggest gain: <b style="color:#2E7D4E">${esc(best.l)} +${f1(best.after - best.before)} pts</b> · ` : ''}Line score = average of all auditors · Total = Eff×15% + Quality×15% + PTP×20% + Process×50%</span></div>
  </div></div>`;
}
/* ---- สไลด์ Before | After ของแต่ละไลน์ ---- */
function baSlide(st, date, rec){
  const { l, A, IM, g, mi } = st;
  const logo = (document.querySelector('.logo .nyg') || {}).src || '';
  const rate = ITEMS.map((_, i) => g.filter(a => +a.scores[i] === 1).length / g.length);
  const okB = rate.filter(x => x >= 1).length, okA = IM.v.filter(x => x >= 1).length;
  const card = (side, tot, kh, procPct, ok) => { const pass = tot >= TARGET, af = side === 'after';
    const row = (n, v, v0) => `<tr><th>${n}</th><td><b style="color:${v==null?'#9aa5b5':col(v)}">${v==null?'–':f1(v)+'%'}</b>${af && v != null && v0 != null && v - v0 > 0.05 ? `<em>+${f1(v - v0)}</em>` : ''}</td></tr>`;
    return `<div class="ba-card ${side}"><div class="ba-h">${af ? 'AFTER IMPROVEMENT' : 'BEFORE'}</div>
      <div class="ba-sc"><div class="sm-big" style="color:${af ? col(tot) : '#5b6577'}">${f1(tot)}<span>%</span></div>
        <span class="pl big2 ${pass ? 'ok' : 'ng'}">${pass ? 'PASS' : 'FAIL'}</span>${af ? ` <span class="gain" style="${tot < A.pct ? 'color:#C62828' : ''}">${tot >= A.pct ? '▲ +' : '▼ '}${f1(tot - A.pct)} pts</span>` : ` <span class="tg2">target ≥ ${TARGET}%</span>`}
        <div class="sm-tb"><i style="width:${Math.min(100, tot)}%;background:${af ? '#1A4593' : '#9aa5b5'}"></i><u></u></div></div>
      <table class="sm-k"><tbody>${row('Process audit', procPct, A.procPct)}${row('Efficiency', kh.eff, A.effHit)}${row('Quality', kh.q, A.qHit)}${row('PTP', kh.ptp, A.ptpHit)}
        <tr><th>Criteria passed (all auditors)</th><td><b>${ok}</b> / ${ITEMS.length}${af && ok > okB ? `<em>+${ok - okB}</em>` : ''}</td></tr></tbody></table></div>`; };
  const cname = c => esc(tCat(c)[0]);
  const rows = CATS.map(c => { const b = A.hit[c.key] ?? 0, a = IM.hit[c.key] ?? b;
    return `<div class="ba-cr"><div class="sm-cl"><b style="color:${c.color}">${c.key}</b><span>${cname(c)}</span></div>
      <div class="ba-bars"><div class="ba-b"><div class="st2"><i style="width:${Math.min(100,b)}%;background:#9aa5b5"></i><u></u></div><b>${f1(b)}%</b></div>
      <div class="ba-b"><div class="st2"><i style="width:${Math.min(100,a)}%;background:${c.color}"></i><u></u></div><b style="color:${col(a)}">${f1(a)}%${a - b > 0.05 ? `<em>+${f1(a - b)}</em>` : ''}</b></div></div></div>`; }).join('');
  const gains = TOPICS.map(tp => ({ tp, b: avg(rate.slice(tp.first, tp.first+tp.n)) * tp.points, a: avg(IM.v.slice(tp.first, tp.first+tp.n)) * tp.points }))
    .filter(x => x.a - x.b > 0.001).sort((x, y) => (y.a - y.b) - (x.a - x.b)).slice(0, 4);
  const tName = no => tTopic(no, TOPIC[no].t, TOPIC[no].sub, ITEMS.filter(it=>it.topic===no).map(it=>it.t));
  return `<div class="sl-wrap" data-line="${esc(l)}_BeforeAfter"><div class="slide ba">
    <div class="s-top"><div class="s-brand">${logo ? `<img src="${logo}" alt="">` : ''}<div><small>NiSE Assessment · Before vs After Improvement</small><b>${esc(l.toUpperCase())}</b></div></div>
      <div class="s-meta"><b>${esc(dmyFull(date))}</b><span>${[mi.so && 'SO ' + mi.so, mi.product && 'Product: ' + mi.product, mi.style && 'Style: ' + mi.style].filter(Boolean).map(esc).join(' · ')} · ${g.length} auditors</span></div></div>
    <div class="ba-body">
      ${card('before', A.pct, { eff: A.effHit, q: A.qHit, ptp: A.ptpHit }, A.procPct, okB)}
      <div class="ba-mid"><h4>Score by category <small>(grey = before · color = after · dashed = ${TARGET}%)</small></h4>${rows}</div>
      ${card('after', IM.total, IM.kh, IM.procPct, okA)}
    </div>
    <div class="s-iss"><h4>Key improvements <small>(${st.fixed} criteria fixed${hasKA(rec && rec.kAfter) ? ' · KPI actual updated' : ''})</small></h4><div class="s-ig ba-ig">${gains.length ? gains.map(x => { const [t, sub] = tName(x.tp.no); return `<div class="si"><span class="sn" style="background:${CAT[x.tp.cat].color}">+${f2(x.a - x.b)}</span><div><b>${x.tp.code} · ${esc(sub)}</b><small>${esc(t)} · ${f2(x.b)} → ${f2(x.a)} / ${x.tp.points}</small></div></div>`; }).join('') : '<div class="si"><div><b>KPI actual improved</b><small>No checklist criteria changed</small></div></div>'}</div></div>
    <div class="s-foot"><span>${mi.facil ? 'Shopfloor facilitators: <b>' + esc(mi.facil) + '</b>' : ''}</span><span>Line score = average of all auditors · Total = Eff×15% + Quality×15% + PTP×20% + Process×50%</span></div>
  </div></div>`;
}
const linePickerConfig = prefix => ({ picker:`${prefix}-line-picker`, select:`${prefix}-line`, trigger:`${prefix}-line-trigger`, label:`${prefix}-line-label`, menu:`${prefix}-line-menu` });
const LR_LINE_PICKER = linePickerConfig('lr'), AP_LINE_PICKER = linePickerConfig('ap');
function syncLinePicker(config){
  const select = $('#'+config.select), label = $('#'+config.label), menu = $('#'+config.menu);
  label.textContent = select.selectedOptions[0]?.textContent || rT('reports.common.allLines');
  menu.innerHTML = [...select.options].map(option =>
    `<div class="line-filter-option" role="option" data-line-picker-option="${esc(option.value)}" aria-selected="${option.selected}" tabindex="${option.selected?'0':'-1'}">${esc(option.textContent)}</div>`
  ).join('');
}
function setLinePickerOpen(config, open, focusSelected = false){
  const picker = $('#'+config.picker), trigger = $('#'+config.trigger), menu = $('#'+config.menu);
  if (open) {
    document.body.appendChild(menu);
    menu.classList.add('is-portaled');
    menu.hidden = false;
    const rect = trigger.getBoundingClientRect();
    menu.style.minWidth = `${rect.width}px`;
    menu.style.maxWidth = 'min(360px, calc(100vw - 16px))';
    const menuWidth = menu.getBoundingClientRect().width;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - menuWidth - 8));
    const top = rect.bottom + menu.offsetHeight + 8 <= window.innerHeight
      ? rect.bottom + 4
      : Math.max(8, rect.top - menu.offsetHeight - 4);
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  } else {
    menu.hidden = true;
    menu.classList.remove('is-portaled');
    menu.removeAttribute('style');
    if (menu.parentElement !== picker) picker.appendChild(menu);
  }
  trigger.setAttribute('aria-expanded', String(open));
  if (open && focusSelected) (menu.querySelector('[aria-selected="true"]') || menu.firstElementChild)?.focus();
}
function chooseLinePickerOption(config, option){
  const select = $('#'+config.select), value = option.getAttribute('data-line-picker-option');
  if (value === null) return;
  select.value = value;
  syncLinePicker(config);
  setLinePickerOpen(config, false);
  $('#'+config.trigger).focus();
  select.dispatchEvent(new Event('change', {bubbles:true}));
}
function bindLinePicker(config){
  const picker = $('#'+config.picker), trigger = $('#'+config.trigger), menu = $('#'+config.menu);
  syncLinePicker(config);
  trigger.addEventListener('click', () => setLinePickerOpen(config, menu.hidden, true));
  trigger.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setLinePickerOpen(config, true, true);
    }
  });
  menu.addEventListener('click', e => {
    const option = e.target.closest('[data-line-picker-option]');
    if (option) chooseLinePickerOption(config, option);
  });
  menu.addEventListener('keydown', e => {
    const options = [...menu.querySelectorAll('[data-line-picker-option]')];
    const current = options.indexOf(e.target.closest('[data-line-picker-option]'));
    let next = current;
    if (e.key === 'Escape') {
      e.preventDefault();
      setLinePickerOpen(config, false);
      trigger.focus();
    } else if (e.key === 'ArrowDown' && options.length) next = (Math.max(current, 0) + 1) % options.length;
    else if (e.key === 'ArrowUp' && options.length) next = current <= 0 ? options.length - 1 : current - 1;
    else if (e.key === 'Home' && options.length) next = 0;
    else if (e.key === 'End' && options.length) next = options.length - 1;
    else if ((e.key === 'Enter' || e.key === ' ') && current >= 0) {
      e.preventDefault();
      chooseLinePickerOption(config, options[current]);
      return;
    } else return;
    e.preventDefault();
    options.forEach((option, index) => { option.tabIndex = index === next ? 0 : -1; });
    options[next]?.focus();
  });
  picker.addEventListener('focusout', e => {
    if (!picker.contains(e.relatedTarget) && !menu.contains(e.relatedTarget)) setLinePickerOpen(config, false);
  });
  document.addEventListener('click', e => {
    if (!picker.contains(e.target) && !menu.contains(e.target)) setLinePickerOpen(config, false);
  });
}
async function renderLR(){
  const date = $('#lr-date').value || reportToday(), box = $('#lr-slides'); REPORT_DATE = date;
  syncDateControl('lr-date');
  const sel = $('#lr-line');
  { const v = sel.value, allLines = CUR_BU ? rT('reports.line.allLinesInBU', {bu:CUR_BU}) : rT('reports.common.allLines'); sel.innerHTML = `<option value="">${esc(allLines)}</option>` + BL().map(l=>`<option value="${esc(l)}">${esc(l)}</option>`).join(''); sel.value = BL().includes(v) ? v : ''; }
  syncLinePicker(LR_LINE_PICKER);
  box.innerHTML = i18nEmpty('common.loading');
  let all, recs = [];
  try { [all, recs] = await Promise.all([audits(date, date), !IMP_ON ? [] : call('getImprove', date).catch(e => { toast(rT('reports.line.improvementLoadFailed', {error:String(e).replace(/^Error:\s*/, '')}), { assertive: true }); return []; })]); } catch(e) { box.innerHTML = loadErrorEmpty(e); return; }
  const list = perAuditor(all.filter(a => OK_TYPE(a.type) && inBU(a.line)));
  const submittedLines = new Set(list.map(a=>a.line));
  const lines = sortLinesByAudit(sel.value ? [sel.value] : [...new Set([...BL(), ...list.map(a=>a.line).filter(inBU)])], submittedLines);
  /* แต่ละไลน์: ถ้ามี Improvement → สไลด์ Before | After ก่อน แล้วตามด้วยสไลด์รายละเอียด */
  const html = lines.map(l => { const g = list.filter(a => a.line === l).sort((a,b)=>(b.pct??-1)-(a.pct??-1)), rec = (recs || []).find(r => r.line === l);
    if (!g.length) return `<div class="empty">${esc(rT('reports.line.noAudits', {line:l,date:dmyFull(date)}))}</div>`;
    const st = lineStat(l, g, rec);
    return (st.IM ? baSlide(st, date, rec) : '') + lrSlide(l, g, date, rec); }).join('');
  /* แถบสถานะ: เห็นได้ทันทีว่าโหลด Improvement ของไลน์ไหนมาแล้ว */
  const stat = lines.map(l => { const r = (recs || []).find(x => x.line === l); return `<span class="tag" style="${r ? 'background:var(--goodBg);color:var(--good)' : ''}">${esc(l)}: ${r ? esc(rT('reports.line.improvementSaved', {time:String(r.updated || '').slice(11) || r.updated || ''})) : esc(rT('reports.line.noImprovementToday'))}</span>`; }).join(' ');
  box.innerHTML = (IMP_ON ? `<div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:-6px">${stat}</div>` : '') + html; lrScale();
}
const slideScaleObserver = typeof ResizeObserver === 'function'
  ? new ResizeObserver(entries => entries.forEach(({target}) => target.style.setProperty('--k', target.clientWidth / 1280)))
  : null;
const observedSlideWraps = new Set();
function lrScale(){
  const wraps = [...document.querySelectorAll('.sl-wrap')];
  if (slideScaleObserver) observedSlideWraps.forEach(w => { if (!w.isConnected) { slideScaleObserver.unobserve(w); observedSlideWraps.delete(w); } });
  wraps.forEach(w => {
    w.style.setProperty('--k', w.clientWidth / 1280);
    if (slideScaleObserver && !observedSlideWraps.has(w)) {
      slideScaleObserver.observe(w);
      observedSlideWraps.add(w);
    }
  });
  const first = document.querySelector('#p-line.on #lr-slides>.sl-wrap');
  if (!first) return;
  const styles = getComputedStyle(first.parentElement);
  const columns = Number(styles.getPropertyValue('--lr-columns')) || 1;
  const gap = parseFloat(styles.columnGap) || 0;
  const availableWidth = (first.parentElement.clientWidth - gap * (columns - 1)) / columns;
  const availableHeight = Math.max(200, window.innerHeight - first.getBoundingClientRect().top - 16);
  const scale = Math.min(availableWidth / 1280, availableHeight / 720);
  document.querySelectorAll('#p-line.on #lr-slides>.sl-wrap').forEach(w => {
    w.style.width = `${scale * 1280}px`;
    w.style.setProperty('--k', scale);
  });
}

/* ---- Export สไลด์เป็น PNG (2560×1440) · วาด HTML ลง SVG foreignObject แล้วแปลงเป็นรูป ---- */
const NS_SVG = 'http:' + '/' + '/www.w3.org/2000/svg', NS_XHTML = 'http:' + '/' + '/www.w3.org/1999/xhtml';
let FONT_CSS = null;
async function fontCss(){   /* ฝังฟอนต์ Prompt ลงในรูป (ถ้าโหลดไม่ได้จะใช้ฟอนต์สำรองของเครื่อง) */
  if (FONT_CSS != null) return FONT_CSS;
  FONT_CSS = '';
  try {
    const link = document.querySelector('link[href*="fonts.googleapis"]'); if (!link) return '';
    let css = await (await fetch(link.href)).text();
    const urls = [...new Set((css.match(/url\([^)]+\)/g) || []).map(u => u.slice(4, -1).replace(/["']/g, '')))];
    for (const u of urls) {
      const b = await (await fetch(u)).blob();
      const d = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
      css = css.split(u).join(d);
    }
    FONT_CSS = css;
  } catch(e) { FONT_CSS = ''; }
  return FONT_CSS;
}
async function slidePng(slide, scale = 2){
  const W = 1280, H = 720;
  const linkedCss = await Promise.all([...document.querySelectorAll('link[rel="stylesheet"]')]
    .filter(link => new URL(link.href, location.href).origin === location.origin)
    .map(async link => {
      const response = await fetch(link.href);
      if (!response.ok) throw new Error(rT('reports.line.stylesheetLoadFailed', {status:response.status}));
      return response.text();
    }));
  const css = [...document.querySelectorAll('style')].map(x => x.textContent).concat(linkedCss, await fontCss()).join('\n');
  const clone = slide.cloneNode(true); clone.style.transform = 'none'; clone.style.position = 'static';
  const html = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="${NS_SVG}" width="${W*scale}" height="${H*scale}" viewBox="0 0 ${W} ${H}"><foreignObject x="0" y="0" width="${W}" height="${H}"><div xmlns="${NS_XHTML}" style="width:${W}px;height:${H}px;background:#fff"><style><![CDATA[${css.replace(/\]\]>/g, '')}]]></style>${html}</div></foreignObject></svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(rT('reports.line.imageConversionFailed')); });
  const cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale;
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(img, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/png');
}
function previewPNG(){
  const wraps = [...document.querySelectorAll('#lr-slides>.sl-wrap')].filter(w => w.querySelector('.slide'));
  if (!wraps.length) { toast(rT('reports.line.noSlides')); return; }
  const el = document.createElement('div'); el.className = 'scrim lr-preview-scrim';
  el.innerHTML = `<div class="modal lr-preview-modal" role="dialog" aria-modal="true" aria-labelledby="lr-preview-title"><div><h3 id="lr-preview-title">${esc(rT('reports.line.previewTitle', {count:wraps.length}))}</h3><div class="sub" style="margin:0">${esc(rT('reports.line.previewInstruction'))}</div></div><div class="lr-preview-list">${wraps.map((w,i)=>`<div class="lr-preview-item"><div class="lr-preview-frame" data-preview-index="${i}"></div><div class="lr-preview-label">${esc(w.dataset.line||`Slide ${i+1}`)}</div></div>`).join('')}</div><div class="lr-preview-actions"><button class="btn" data-a="cancel">${esc(rT('reports.common.cancel'))}</button><button class="btn pri" data-a="confirm">${esc(rT('reports.line.confirmExport'))}</button></div></div>`;
  document.body.appendChild(el);
  el.querySelectorAll('.lr-preview-frame').forEach((frame,i)=>{
    const copy=wraps[i].querySelector('.slide').cloneNode(true);
    copy.style.transform=`scale(${frame.clientWidth/1280})`;
    copy.style.transformOrigin='top left';
    copy.style.position='absolute';
    frame.appendChild(copy);
  });
  const close=()=>{el.remove();document.removeEventListener('keydown',onKey);$('#lr-png').focus();};
  const onKey=e=>{if(e.key==='Escape')close();};
  document.addEventListener('keydown',onKey);
  el.addEventListener('click',e=>{
    if(e.target===el||e.target.closest('[data-a="cancel"]'))close();
    else if(e.target.closest('[data-a="confirm"]')){close();exportPNG();}
  });
  el.querySelector('[data-a="confirm"]').focus();
}
async function exportPNG(){
  const wraps = [...document.querySelectorAll('#lr-slides .sl-wrap')];
  if (!wraps.length) { toast(rT('reports.line.noSlides')); return; }
  const btn = $('#lr-png'), label = btn.querySelector('.lr-png-label');
  btn.disabled = true; btn.setAttribute('aria-label',rT('reports.line.generating')); btn.title = rT('reports.line.generating'); label.textContent = rT('reports.line.generating');
  const out = [];
  try {
    await ensureReportPhotosLoaded($('#lr-slides'));
    for (const w of wraps) {
      const name = `NiSE_LineResult_${(w.dataset.line || 'Line').replace(/\s+/g, '')}_${$('#lr-date').value}.png`;
      out.push({ name, url: await slidePng(w.querySelector('.slide')) });
    }
  } catch(e) { toast(String(e), { assertive: true }); }
  btn.disabled = false; btn.setAttribute('aria-label',rT('reports.line.export')); btn.title = rT('reports.line.export'); label.textContent = rT('reports.common.export');
  if (!out.length) return;
  out.forEach(o => { try { const a = document.createElement('a'); a.href = o.url; a.download = o.name; document.body.appendChild(a); a.click(); a.remove(); } catch(e) {} });
   
  const el = document.createElement('div'); el.className = 'scrim';
  el.innerHTML = `<div class="modal" role="dialog" aria-modal="true" style="width:min(100%,980px)"><h3>${esc(rT('reports.line.exportedTitle', {count:out.length}))}</h3><div class="sub" style="margin:0 0 10px">${esc(rT('reports.line.downloadHelp'))}</div>${out.map(o => `<div style="margin-bottom:12px"><img src="${o.url}" alt="${esc(o.name)}" style="width:100%;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.12)"><div class="ctl" style="justify-content:space-between;margin-top:6px"><small>${esc(o.name)}</small><a class="btn sm" href="${o.url}" download="${esc(o.name)}">⬇ ${esc(rT('reports.common.download'))}</a></div></div>`).join('')}<div class="ctl" style="justify-content:flex-end"><button class="btn pri" data-a="close">${esc(rT('reports.common.close'))}</button></div></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-a="close"]')) el.remove(); });
}
function bindLR(){
  $('#lr-date').value = reportToday();
  syncDateControl('lr-date');
  $('#lr-date').addEventListener('change', renderLR);
  $('#lr-line').addEventListener('change', renderLR);
  bindLinePicker(LR_LINE_PICKER);
  window.addEventListener('resize', lrScale);
  $('#lr-png').addEventListener('click', previewPNG);
}

/* =================== PAGE : IMPROVEMENT =================== */
/* ฐาน = ผลของทุก auditor ในไลน์ (วันที่เลือก) · อัตราผ่านรายเกณฑ์ = จำนวนคนให้ผ่าน ÷ จำนวนคน
   ผ่านครบทุกคน → ล็อก · ข้อที่ยังมีคนให้ไม่ผ่าน → ติ๊ก "แก้ไขแล้ว" ได้ (นับเป็นผ่าน 100%) */
const IMP = { date:'', line:'', g:[], rate:[], items:{}, notes:{}, photos:{}, rec:null, dirty:false, camNo:0 };
async function renderIMP(){
  const date = $('#im-date').value || ymd(new Date()), body = $('#im-body'); REPORT_DATE = date;
  syncDateControl('im-date');
  if (!IMP.line || !BL().includes(IMP.line)) IMP.line = BL()[0] || '';
  if (!IMP.line) { $('#im-lines').innerHTML = ''; body.innerHTML = '<div class="empty">BU นี้ยังไม่มีไลน์ · ตั้งค่าในชีต Lines คอลัมน์ BU</div>'; return; }
  $('#im-lines').innerHTML = BL().map(l => `<button type="button" data-v="${esc(l)}" aria-pressed="${l===IMP.line}">${esc(l)}</button>`).join('');
  body.innerHTML = i18nEmpty('common.loading');
  let all, recs;
  try { [all, recs] = await Promise.all([audits(date, date), call('getImprove', date)]); } catch(e) { body.innerHTML = loadErrorEmpty(e); return; }
  const l = IMP.line, g = perAuditor(all.filter(a => OK_TYPE(a.type) && inBU(a.line) && a.line === l));
  if (!g.length) { body.innerHTML = `<div class="empty">${esc(l)}: ยังไม่มีผลประเมินวันที่ ${esc(dmyFull(date))} · ให้ auditor ประเมินก่อน แล้วจึงทำ Improvement</div>`; return; }
  const rec = (recs || []).find(r => r.line === l) || null;
  Object.assign(IMP, { date, g, A: avgAudit(g), rate: ITEMS.map((_, i) => g.filter(a => +a.scores[i] === 1).length / g.length), rec,
    items: {...(rec?.items || {})}, notes: {...(rec?.notes || {})}, photos: JSON.parse(JSON.stringify(rec?.photos || {})), dirty:false,
    kBase: lineK(g), kAfter: {effA:'', qA:'', ptpA:'', ...(rec?.kAfter || {})} });
  drawIMP();
}
 
function impCalc(){ return impCompute(IMP.A, IMP.rate, IMP.items, IMP.kBase, IMP.kAfter); }
 
const lineK = g => { const w = g.filter(a => ['effA','qA','ptpA'].some(f => a.k[f] !== '' && a.k[f] != null)).sort((x,y)=>String(x.ts).localeCompare(String(y.ts))).pop(); return {...((w || g[0] || {}).k || {})}; };
const hasKA = ka => !!ka && ['effA','qA','ptpA'].some(f => ka[f] !== '' && ka[f] != null);
function impCompute(A, rate, items, kBase, kAfter){
  items = items || {};
  const v = ITEMS.map((_, i) => items[i] ? 1 : rate[i]);
  const cats = {}; CATS.forEach(c => cats[c.key] = 0); let proc = 0;
  TOPICS.forEach(tp => { const sc = avg(v.slice(tp.first, tp.first + tp.n)) * tp.points; cats[tp.cat] += sc; proc += sc; });
  const hit = {}; CATS.forEach(c => hit[c.key] = cats[c.key] / c.max * 100);
  const procPct = proc / PROC_MAX * 100;
  let total = A.pct == null ? null : A.pct + 0.5 * (procPct - A.procPct);    
  let kk = null, kh = { eff: A.effHit, q: A.qHit, ptp: A.ptpHit };
  if (hasKA(kAfter) && kBase) {    
    kk = {...kBase}; ['effA','qA','ptpA'].forEach(f => { if (kAfter[f] !== '' && kAfter[f] != null) kk[f] = kAfter[f]; });
    const ent = f => kAfter[f] !== '' && kAfter[f] != null;    
    kh = { eff: ent('effA') ? hitOf(kk.effT, kk.effA) : A.effHit, q: ent('qA') ? hitOf(kk.qT, kk.qA) : A.qHit, ptp: ent('ptpA') ? hitOf(kk.ptpT, kk.ptpA) : A.ptpHit };
    const WS = W_EFF + W_Q + W_PTP + W_PROC, pairs = [[kh.eff, A.effHit, W_EFF], [kh.q, A.qHit, W_Q], [kh.ptp, A.ptpHit, W_PTP]];
     
    if (A.pct != null && pairs.every(([a2, b2]) => a2 == null || b2 != null)) total = A.pct + (procPct - A.procPct) * W_PROC / WS + pairs.reduce((t, [a2, b2, w]) => t + (a2 == null ? 0 : (a2 - b2) * w / WS), 0);
    else total = totalOf(kk, procPct);
  }
  return { v, cats, hit, proc, procPct, total, kk, kh };
}
function impTopHTML(r){
  const { A } = IMP, nFix = Object.keys(IMP.items).filter(i => IMP.items[i]).length, nOpen = IMP.rate.filter(x => x < 1).length;
  const d = (a, b) => { const x = b - a; return `<span class="${x > 0.05 ? 'up' : ''}">${x > 0.05 ? '▲ +' + f1(x) : x < -0.05 ? '▼ ' + f1(x) : '±0'}</span>`; };
  return `<div class="im-top">
    <div class="kpi"><div class="l">Total ก่อน → หลัง</div><div class="v"><small>${f1(A.pct)}% →</small> <span style="color:${col(r.total)}">${f1(r.total)}%</span></div><div class="s">${d(A.pct, r.total)} pts · ${r.total >= TARGET ? '<b style="color:var(--good)">ผ่านเป้า ' + TARGET + '%</b>' : 'ขาดอีก ' + f1(TARGET - r.total) + ' pts ถึง ' + TARGET + '%'}</div></div>
    <div class="kpi"><div class="l">Process ก่อน → หลัง (/${PROC_MAX})</div><div class="v"><small>${f1(A.proc)} →</small> ${f1(r.proc)}</div><div class="s">${d(A.procPct, r.procPct)} % · ${f1(A.procPct)}% → ${f1(r.procPct)}%</div></div>
    <div class="kpi"><div class="l">เกณฑ์ที่แก้ไขแล้ว</div><div class="v">${nFix}<small> / ${nOpen}</small></div><div class="s">จากเกณฑ์ที่มีคนให้ไม่ผ่าน · ล็อกแล้ว ${ITEMS.length - nOpen} ข้อ</div></div>
    <div class="kpi"><div class="l">บันทึกล่าสุด</div><div class="v" style="font-size:18px">${IMP.rec ? esc(IMP.rec.updated) : '–'}</div><div class="s">${IMP.rec ? (IMP.rec.by ? 'โดย ' + esc(IMP.rec.by) : 'บันทึกแล้ว') : 'ยังไม่เคยบันทึก'}${IMP.dirty ? ' · <b style="color:#b26a00">มีการแก้ไขที่ยังไม่บันทึก</b>' : ''}</div></div>
  </div>`;
}
function impKpiHTML(r){
  const k = IMP.kBase || {}, ka = IMP.kAfter || {}, A = IMP.A;
  const row = (n, t, ac, f, hb, ha) => `<tr><th>${n}</th><td class="n">${t === '' || t == null ? '–' : esc(t)}</td><td class="n">${ac === '' || ac == null ? '–' : esc(ac)}</td><td class="n"><input class="inp" inputmode="decimal" data-ka="${f}" value="${esc(ka[f] ?? '')}" placeholder="${ac === '' || ac == null ? '' : esc(ac)}"></td><td class="n" data-kh="${f}">${khCell(hb, ha)}</td></tr>`;
  return `<div class="card im-kpi"><div class="card-h"><div><h2>Result KPI · Actual หลังปรับปรุง</h2><p class="note">ใส่ Actual ใหม่หลังปรับปรุง (ช่องว่าง = ใช้ค่าเดิม) · Total หลังปรับปรุงจะคิดจาก KPI ใหม่ + Process หลังปรับปรุง</p></div></div>
    <div class="tw"><table><thead><tr><th>Result KPI</th><th class="n">Target</th><th class="n">Actual (ก่อน)</th><th class="n">Actual (หลังปรับปรุง)</th><th class="n">Hit ก่อน → หลัง</th></tr></thead><tbody>
    ${row('Efficiency -15%', k.effT, k.effA, 'effA', A.effHit, r.kh.eff)}${row('Quality -15%', k.qT, k.qA, 'qA', A.qHit, r.kh.q)}${row('PTP -20%', k.ptpT, k.ptpA, 'ptpA', A.ptpHit, r.kh.ptp)}
    <tr><th>Process Audit -50%</th><td class="n">${PROC_MAX}</td><td class="n">${f1(A.proc)}</td><td class="n" data-kp="1">${f1(r.proc)}</td><td class="n" data-kh="proc">${khCell(A.procPct, r.procPct)}</td></tr></tbody></table></div></div>`;
}
const khCell = (b, a) => { const s = v => v == null ? '–' : `<span style="color:${col(v)};font-weight:700">${f1(v)}%</span>`; return a != null && b != null && Math.abs(a - b) > 0.05 ? `${s(b)} → ${s(a)}` : s(a ?? b); };
function impRefresh(){    
  const r = impCalc();
  $('#im-topbox').innerHTML = impTopHTML(r);
  const A = IMP.A, set = (f, h) => { const c = document.querySelector(`[data-kh="${f}"]`); if (c) c.innerHTML = h; };
  set('effA', khCell(A.effHit, r.kh.eff)); set('qA', khCell(A.qHit, r.kh.q)); set('ptpA', khCell(A.ptpHit, r.kh.ptp)); set('proc', khCell(A.procPct, r.procPct));
}
function drawIMP(){
  const { A, g, line: l, date } = IMP, r = impCalc(), nFix = Object.keys(IMP.items).filter(i => IMP.items[i]).length;
  const nOpen = IMP.rate.filter(x => x < 1).length;
  const d = (a, b) => { const x = b - a; return `<span class="${x > 0.05 ? 'up' : ''}">${x > 0.05 ? '▲ +' + f1(x) : '±0'}</span>`; };
  $('#im-sub').textContent = `${l} · ฐาน: ผลประเมิน ${dTHF(date)} จาก ${g.length} auditor · ข้อที่ทุกคนให้ผ่านถูกล็อก · ติ๊กข้อที่แก้ไขแล้วเพื่อดูคะแนนหลังปรับปรุง`;
  let h = `<div id="im-topbox">${impTopHTML(r)}</div>${impKpiHTML(r)}`;
  h += `  <div class="im-bar"><div class="lg"><span><i style="background:var(--good)"></i>ผ่านทุกคน (ล็อก)</span><span><i style="background:var(--bad)"></i>มีคนให้ไม่ผ่าน · กดเมื่อแก้ไขแล้ว</span><span><i style="background:#1A4593"></i>แก้ไขแล้ว</span></div><span class="sp"></span>
    <button class="btn" id="im-fixall" type="button">แสดงเฉพาะข้อที่ต้องแก้</button>${IMP.rec ? '<button class="btn" id="im-slide" type="button">ดูสไลด์ ก่อน → หลัง</button>' : ''}<button class="btn pri" id="im-save" type="button">บันทึกการปรับปรุง</button></div>`;
  CATS.forEach(c => {
    const [cn] = tCat(c);
    h += `<div class="im-sec" style="--sc:${c.color}" data-cat="${c.key}"><div class="im-band"><span>${esc(cn)} · ${c.w}%</span><span><em>${f1(A.hit[c.key])}% → ${f1(r.hit[c.key])}%</em></span></div>`;
    c.topics.forEach(([no, t0, sub0, subs0]) => {
      const tp = TOPIC[no], [t, sub, subs] = tTopic(no, t0, sub0, subs0);
      const before = avg(IMP.rate.slice(tp.first, tp.first + tp.n)) * tp.points, after = avg(r.v.slice(tp.first, tp.first + tp.n)) * tp.points;
      const allok = IMP.rate.slice(tp.first, tp.first + tp.n).every(x => x >= 1);
      const ph = phList(IMP.photos[no]);
      h += `<div class="im-tp${allok ? ' allok' : ''}" data-no="${no}"><div class="tt"><b>${tp.code} ${esc(t)}</b><small>${esc(sub)}</small><span class="sc" style="color:${col(after / tp.points * 100)}">${f2(before)} → ${f2(after)} / ${tp.points}</span></div><div class="its">${
        subs.map((s, k) => { const i = tp.first + k, rt = IMP.rate[i], nP = Math.round(rt * g.length);
          return rt >= 1 ? `<div class="im-it lock" title="ทุก auditor ให้ผ่าน · ล็อก"><span class="bx">✓</span><span>${esc(s)}</span><span class="rt">${nP}/${g.length} 🔒</span></div>`
            : `<button type="button" class="im-it open" data-i="${i}" aria-pressed="${!!IMP.items[i]}"><span class="bx">✓</span><span>${esc(s)}</span><span class="rt">${IMP.items[i] ? 'แก้ไขแล้ว' : `${nP}/${g.length} ผ่าน`}</span></button>`; }).join('')
      }</div><div class="ev">${allok ? '✓ ผ่านทุกคน' : `<textarea data-imn="${no}" placeholder="สิ่งที่ปรับปรุง / หลักฐาน">${esc(IMP.notes[no] || '')}</textarea><div class="im-ph">${ph.map((u, k) => `<button type="button" data-imz="${no}|${k}" style="background-image:${esc(cssImageUrl(u))}" aria-label="รูปหลังปรับปรุง ${k+1}"><span class="x" data-imd="${no}|${k}">×</span></button>`).join('')}${ph.length < MAX_PHOTOS ? `<button type="button" class="add" data-imc="${no}" aria-label="ถ่ายรูปหลังปรับปรุง">📷</button>` : ''}</div>`}</div></div>`;
    });
    h += `</div>`;
  });
  $('#im-body').innerHTML = h;
  if (IMP.onlyOpen) impFilter(true);
}
function impFilter(on){
  IMP.onlyOpen = on;
  document.querySelectorAll('#im-body .im-tp').forEach(x => x.hidden = on && x.classList.contains('allok'));
  document.querySelectorAll('#im-body .im-sec').forEach(sec => sec.hidden = on && ![...sec.querySelectorAll('.im-tp')].some(x => !x.hidden));
  const b = $('#im-fixall'); if (b) b.textContent = on ? 'แสดงทุกข้อ' : 'แสดงเฉพาะข้อที่ต้องแก้';
}
async function saveIMP(){
  const btn = $('#im-save'); btn.disabled = true; const n = Object.values(IMP.photos).flat().filter(u => /^data:/.test(u)).length; btn.textContent = n ? `กำลังบันทึก + อัปโหลดรูป ${n}…` : 'กำลังบันทึก…';
  const r = impCalc(), items = {}; Object.keys(IMP.items).forEach(i => { if (IMP.items[i]) items[i] = 1; });
  const notes = {}; Object.entries(IMP.notes).forEach(([k, v]) => { if (v && v.trim()) notes[k] = v.trim(); });
  try {
    IMP.rec = await call('saveImprove', { date: IMP.date, line: IMP.line, items, notes, photos: IMP.photos, kAfter: IMP.kAfter, procBefore: Math.round(IMP.A.proc*100)/100, procAfter: Math.round(r.proc*100)/100,
      totalBefore: IMP.A.pct == null ? '' : Math.round(IMP.A.pct*10)/10, totalAfter: r.total == null ? '' : Math.round(r.total*10)/10, by: $('#f-auditor').value.trim() || (isAdmin() ? 'Admin' : '') });
    IMP.photos = JSON.parse(JSON.stringify(IMP.rec.photos || {})); IMP.dirty = false; toast('บันทึกการปรับปรุงแล้ว'); drawIMP();
  } catch(e) { toast('บันทึกไม่สำเร็จ: ' + String(e).replace(/^Error:\s*/, ''), { assertive: true }); btn.disabled = false; btn.textContent = 'บันทึกการปรับปรุง'; }
}
function bindIMP(){
  $('#im-date').value = ymd(new Date());
  syncDateControl('im-date');
  const reload = () => { if (IMP.dirty && !window.confirm('มีการแก้ไขที่ยังไม่บันทึก · ออกจากหน้านี้โดยไม่บันทึก?')) return false; renderIMP(); return true; };
  $('#im-date').addEventListener('change', reload);
  $('#im-today').addEventListener('click', () => { $('#im-date').value = ymd(new Date()); reload(); });
  $('#im-lines').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || b.dataset.v === IMP.line) return; const prev = IMP.line; IMP.line = b.dataset.v; if (!reload()) IMP.line = prev; });
  const body = $('#im-body');
  body.addEventListener('click', e => {
    const it = e.target.closest('.im-it.open'); if (it) { const i = +it.dataset.i; IMP.items[i] = !IMP.items[i]; IMP.dirty = true; const y = window.scrollY; drawIMP(); window.scrollTo(0, y); return; }
    const del = e.target.closest('[data-imd]'); if (del) { const [no, k] = del.dataset.imd.split('|'); if (!window.confirm('ลบรูปนี้?')) return; IMP.photos[no] = phList(IMP.photos[no]).filter((_, j) => j !== +k); IMP.dirty = true; const y = window.scrollY; drawIMP(); window.scrollTo(0, y); return; }
    const z = e.target.closest('[data-imz]'); if (z) { const [no, k] = z.dataset.imz.split('|'); apZoom(phList(IMP.photos[no])[+k], `${TOPIC[no].code} · หลังปรับปรุง`); return; }
    const c = e.target.closest('[data-imc]'); if (c) { IMP.camNo = +c.dataset.imc; const inp = $('#im-cam'); inp.value = ''; inp.click(); return; }
    if (e.target.id === 'im-save') saveIMP();
    if (e.target.id === 'im-slide') { if (IMP.dirty && !window.confirm('มีการแก้ไขที่ยังไม่บันทึก · ไปหน้าสไลด์โดยไม่บันทึก?')) return; IMP.dirty = false; $('#lr-line').value = ''; go('line'); }
    if (e.target.id === 'im-fixall') impFilter(!IMP.onlyOpen);
  });
  body.addEventListener('input', e => { const n = e.target.dataset.imn; if (n) { IMP.notes[n] = e.target.value; IMP.dirty = true; }
    const f = e.target.dataset.ka; if (f) { IMP.kAfter[f] = e.target.value.trim(); IMP.dirty = true; impRefresh(); } });
  $('#im-cam').addEventListener('change', async e => {
    const no = IMP.camNo, files = [...e.target.files], room = MAX_PHOTOS - phList(IMP.photos[no]).length;
    if (!no || !files.length) return;
    if (files.length > room) toast(`1 หัวข้อเก็บได้สูงสุด ${MAX_PHOTOS} รูป`);
    try { for (const f of files.slice(0, Math.max(0, room))) IMP.photos[no] = [...phList(IMP.photos[no]), await shrink(f)]; } catch(err) { toast(err, { assertive: true }); }
    IMP.dirty = true; const y = window.scrollY; drawIMP(); window.scrollTo(0, y);
  });
  window.addEventListener('beforeunload', e => { if (IMP.dirty) { e.preventDefault(); e.returnValue = ''; } });
}

/* =================== PAGE : ACTION PLAN =================== */
const AP = { acts: new Map(), timers: {}, showPhotos: false, previousOpenIssues: [], expandAllLinesOnRender: false };
const apKey = (date, line, no) => [date, line, no].join('|');
const apFormatDate = date => {
  if (!date) return '';
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
};
const apDatePlusDays = (date, days) => {
  const result = new Date(date + 'T00:00:00Z');
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
};
const apStatus = action => action.status || 'Open';
function apIssueHistory(records, findings, lineFilter){
  const scopedRecords = records.filter(a =>
    OK_TYPE(a.type) && inBU(a.line) && (!lineFilter || a.line === lineFilter)
  );
  const list = perAuditor(scopedRecords);
  const findingsByAuditId = new Map();
  findings.forEach(finding => {
    const auditId = String(finding.auditId);
    if (!findingsByAuditId.has(auditId)) findingsByAuditId.set(auditId, []);
    findingsByAuditId.get(auditId).push(finding);
  });
  const groups = new Map();
  list.forEach(a => {
    const key = a.date + '\u0000' + a.line;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(a);
  });
  const actionsByGroup = new Map();
  scopedRecords.forEach(a => Object.entries(a.acts || {}).forEach(([no, action]) => {
    const key = a.date + '\u0000' + a.line;
    if (!actionsByGroup.has(key)) actionsByGroup.set(key, new Map());
    const topicActions = actionsByGroup.get(key);
    const previous = topicActions.get(no);
    if (!previous || a.ts > previous.ts) topicActions.set(no, {action, ts: a.ts});
  }));
  const statuses = [];
  groups.forEach(g => {
    const groupKey = g[0].date + '\u0000' + g[0].line;
    const auditIds = g.map(a => a.id);
    const lineFindings = g.flatMap(a => findingsByAuditId.get(String(a.id)) || []);
    const topics = new Map(lineIssues(g).map(issue => [issue.tp.no, issue.tp]));
    const topicActions = actionsByGroup.get(groupKey) || new Map();
    topicActions.forEach((_, no) => {
      const topic = TOPICS.find(tp => tp.no === +no);
      if (topic) topics.set(topic.no, topic);
    });
    lineFindings.forEach(finding => {
      const topic = TOPICS.find(tp => tp.no === finding.topicNo);
      if (topic) topics.set(topic.no, topic);
    });
    topics.forEach((topic, topicNo) => {
      const action = (topicActions.get(String(topicNo)) || {}).action || {};
      statuses.push({
        date: g[0].date,
        line: g[0].line,
        topic: topicNo,
        status: apStatus(action)
      });
    });
  });
  return statuses;
}
function syncAPActionMore(container){
  const wrappers = container.matches('.ap-action-input')
    ? [container]
    : container.querySelectorAll('.ap-action-input');
  wrappers.forEach(wrapper => {
    const textarea = wrapper.querySelector('textarea');
    const button = wrapper.querySelector('[data-ap-action-more]');
    const hasMore = textarea.clientHeight > 0 &&
      textarea.scrollHeight > textarea.clientHeight + 1 &&
      textarea.scrollTop + textarea.clientHeight < textarea.scrollHeight - 1;
    button.hidden = !hasMore;
  });
}
function setAPActionCounts(open, close, previousOpen){
  const openLink = $('#action-submenu [data-action-view="open"]');
  openLink.dataset.count = open == null ? '…' : String(open);
  const historyButton = $('#ap-open-history');
  historyButton.hidden = false;
  historyButton.disabled = open == null || !previousOpen;
  const closeLink = $('#action-submenu [data-action-view="close"]');
  closeLink.dataset.count = close == null ? '…' : String(close);
  refreshAPActionCountLabels();
}
function refreshAPActionCountLabels(){
  const openLink = $('#action-submenu [data-action-view="open"]');
  const closeLink = $('#action-submenu [data-action-view="close"]');
  if (!openLink || !closeLink) return;
  openLink.textContent = I18N.t('nav.openActionsCount', {count:openLink.dataset.count || '…'});
  closeLink.textContent = I18N.t('nav.closedActionsCount', {count:closeLink.dataset.count || '…'});
}
function getActionLanguageModalState(){
  const history = document.querySelector('.ap-history-open-scrim');
  const detail = document.querySelector('.ap-detail-modal');
  const zoom = document.querySelector('.ap-zoom');
  let state = null;
  if (history) state = {type:'history'};
  else if (detail) state = {type:'detail', key:detail.dataset.actionKey};
  else if (zoom?.dataset.galleryPhotos) state = {
    type:'gallery',
    photos:JSON.parse(zoom.dataset.galleryPhotos),
    caption:zoom.dataset.galleryCaption
  };
  else if (zoom?.dataset.photoUrl) state = {
    type:'photo',
    url:zoom.dataset.photoUrl,
    caption:zoom.dataset.photoCaption
  };
  const modal = history || detail?.closest('.scrim') || zoom?.closest('.scrim');
  modal?.querySelector('[data-a="close"]')?.click();
  return state;
}
function restoreActionLanguageModal(state){
  if (!state) return;
  if (state.type === 'history') {
    showAPPreviousOpen();
  } else if (state.type === 'detail') {
    const row = [...document.querySelectorAll('.ap-i')].find(item => item.dataset.ak === state.key);
    const button = row?.querySelector('[data-ap-detail]');
    if (button) apDetail(button);
  } else if (state.type === 'gallery') {
    apZoomGallery(state.photos, state.caption);
  } else if (state.type === 'photo') {
    apZoom(state.url, state.caption);
  }
}
async function renderAP(){
  const date = $('#ap-date').value || reportToday(); REPORT_DATE = date; const box = $('#ap-body'), sel = $('#ap-line'), flt = $('#ap-filter').value;
  setAPActionCounts(null, null);
  syncDateControl('ap-date');
  const selectedLine = sel.value;
  box.innerHTML = i18nEmpty('common.loading');
  let allHistory, acts, allFindings;
  try { [allHistory, acts, allFindings] = await Promise.all([audits(date, date), call('getActions', date), call('getFindings', date)]); } catch(e) { box.innerHTML = loadErrorEmpty(e); return; }
  const all = allHistory.filter(a => a.date === date);
  const findings = allFindings.filter(finding => finding.date === date);
  AP.acts = new Map((acts || []).map(a => [a.key, a]));
  const findingsByAuditId = new Map();
  findings.forEach(finding => {
    const auditId = String(finding.auditId);
    if (!findingsByAuditId.has(auditId)) findingsByAuditId.set(auditId, []);
    findingsByAuditId.get(auditId).push(finding);
  });
  const list = perAuditor(all.filter(a => OK_TYPE(a.type) && inBU(a.line) && isReportLine(a.line)));
   
  list.filter(a => a.ext).forEach(a => Object.entries(a.acts || {}).forEach(([no, x]) => { const k = apKey(date, a.line, no); AP.acts.set(k, {...x, key: k, ext: a.ext}); }));
  list.filter(a => a.ext).forEach(a => TOPICS.forEach(tp => { const k = apKey(date, a.line, tp.no); if (!AP.acts.has(k)) AP.acts.set(k, {key: k, ext: a.ext}); }));
  const submittedLines = new Set(list.map(a=>a.line));
  const availableLines = SHOW_ALL_AUDIT_LINES
    ? [...new Set(list.map(a=>a.line).filter(inBU))]
    : [...new Set([...BL(), ...list.map(a=>a.line).filter(inBU)])];
  const allLinesLabel = CUR_BU
    ? I18N.t('reports.action.allLinesInBU', {bu:CUR_BU})
    : I18N.t('reports.period.allLines');
  sel.innerHTML = `<option value="">${esc(allLinesLabel)}</option>` + availableLines.map(l=>`<option value="${esc(l)}">${esc(l)}</option>`).join('');
  sel.value = availableLines.includes(selectedLine) ? selectedLine : '';
  syncLinePicker(AP_LINE_PICKER);
  const lines = sortLinesByAudit(sel.value ? [sel.value] : availableLines, submittedLines);
  let openCount = 0, closeCount = 0;
  const html = lines.map(l => {
    const g = list.filter(a => a.line === l);
    if (!g.length) return '';
    const A = avgAudit(g), mi = lineMeta(l);
    const lineFindings = g.flatMap(a => findingsByAuditId.get(String(a.id)) || []);
    const auditorByAuditId = new Map(g.map(a => [String(a.id), a.auditorName || a.auditor || '']));
    let iss = lineIssues(g).map(x => {
      const auditFindings = window.NiseDataReader.matchFindings(lineFindings, g.map(a => a.id), x.tp.code);
      const noteByText = new Map();
      const addAuditorNote = (by, text) => {
        if (typeof text !== 'string' || !text.trim()) return;
        const note = text.trim(), author = String(by || '').trim();
        if (note === '.') return;
        const key = `${author}\u0000${note}`;
        if (!noteByText.has(key)) noteByText.set(key, {by:author, t:note});
      };
      (x.notes || []).forEach(note => addAuditorNote(note.by, note.t));
      auditFindings.forEach(finding =>
        addAuditorNote(auditorByAuditId.get(String(finding.auditId)), finding.note)
      );
      const auditorNotes = [...noteByText.values()];
      const photoByKey = new Map();
      const addPhoto = (auditId, url, by) => {
        const key = String(auditId) + '\u0000' + url;
        if (!photoByKey.has(key)) photoByKey.set(key, {u: url, by});
      };
      g.forEach(a => phList((a.photos || {})[x.tp.no]).forEach(url =>
        addPhoto(a.id, url, a.auditor)
      ));
      const ph = [...photoByKey.values()];
      const act = AP.acts.get(apKey(date, l, x.tp.no)) || {};
      return {...x, ph, auditFindings, auditorNotes, act, status: apStatus(act)};
    });
    const nDone = iss.filter(x => x.status === 'Done').length;
    const visibleWithPhoto = x => flt !== 'photo' || x.ph.length > 0;
    if (iss.some(x => x.status !== 'Done' && visibleWithPhoto(x))) openCount++;
    if (iss.some(x => x.status === 'Done' && visibleWithPhoto(x))) closeCount++;
    iss = iss.filter(x => ACTION_VIEW === 'close'
      ? x.status === 'Done'
      : x.status !== 'Done');
    if (flt === 'photo') iss = iss.filter(x => x.ph.length);
    if (!iss.length) return '';
    const expanded = AP.expandAllLinesOnRender || Boolean(sel.value && sel.value === l);
    return `<div class="ap-line${expanded ? ' expanded' : ''}"><div class="ap-lh" role="button" tabindex="0" aria-expanded="${expanded}"><b>${esc(l)}</b><span>${[mi.product, mi.style && `${I18N.t('reports.action.styleLabel')} ${mi.style}`, mi.so && `${I18N.t('reports.action.salesOrderLabel')} ${mi.so}`].filter(Boolean).map(esc).join(' · ')}</span><span>${esc(I18N.t('reports.action.lineScore', {score:f1(A.pct)}))} · ${esc(I18N.t('reports.action.auditorCount', {count:g.length}))}</span>
      <div class="ap-prog">${esc(I18N.t('reports.action.actionsDone', {done:nDone,total:lineIssues(g).length}))}<i><u style="width:${lineIssues(g).length ? nDone/lineIssues(g).length*100 : 0}%"></u></i></div></div>
      <div class="ap-line-content">
        <div class="ap-list">${iss.length ? iss.map(x => apItem(date, l, g.length, x)).join('') : `<div class="empty" style="padding:16px">${esc(I18N.t('reports.action.noMatch'))}</div>`}</div>
      </div></div>`;
  }).join('');
  box.innerHTML = ACTION_VIEW === 'open' && openCount === 0
    ? `<div class="empty">${esc(I18N.t('reports.action.noOpenActions'))}</div>`
    : html || i18nEmpty('common.noData');
  AP.expandAllLinesOnRender = false;
  syncAPActionMore(box);
  AP.previousOpenIssues = window.NiseDataReader.getLatestIssueStatuses(
    apIssueHistory(allHistory, allFindings, sel.value), date
  ).filter(issue => issue.status !== 'Done' && issue.date < date);
  const previousOpen = AP.previousOpenIssues.length > 0;
  setAPActionCounts(openCount, closeCount, previousOpen);
}
function showAPPreviousOpen(){
  const groups = new Map();
  AP.previousOpenIssues.forEach(issue => {
    const bu = buOf(issue.line);
    const key = JSON.stringify([bu, issue.line, issue.date]);
    if (!groups.has(key)) groups.set(key, {bu, line: issue.line, date: issue.date, count: 0});
    groups.get(key).count++;
  });
  const rows = [...groups.values()].sort((a, b) =>
    b.date.localeCompare(a.date) || a.line.localeCompare(b.line, undefined, {numeric:true})
  );
  const returnFocus = $('#action-tab [data-p="action"]');
  ACTION_MENU_OPEN = false;
  $('#action-submenu').hidden = true;
  $('#action-tab [data-p="action"]').setAttribute('aria-expanded', 'false');
  const el = document.createElement('div');
  el.className = 'scrim ap-history-open-scrim';
  el.innerHTML = `<div class="modal ap-history-open-modal" role="dialog" aria-modal="true" aria-labelledby="ap-history-open-title">
    <div class="manage-modal-head"><div><h3 id="ap-history-open-title">${esc(I18N.t('reports.action.historyTitle'))}</h3><div class="sub" style="margin:0">${esc(I18N.t('reports.action.historyAsOf', {date:dTH(REPORT_DATE)}))}</div></div><button type="button" class="btn sm" data-a="close" aria-label="${esc(I18N.t('reports.action.close'))}">×</button></div>
    <div class="ap-history-open-list"><table class="ap-history-open-table"><thead><tr><th>${esc(periodText('bu'))}</th><th>${esc(periodText('line'))}</th><th>${esc(periodText('date'))}</th><th>${esc(I18N.t('reports.action.historyOpenCount'))}</th></tr></thead><tbody>${rows.map(row => `<tr class="ap-history-open-row" tabindex="0" aria-label="${esc(I18N.t('reports.action.historyRow', {line:row.line,date:dTH(row.date)}))}" data-ap-open-line="${esc(row.line)}" data-ap-open-date="${esc(row.date)}"><td>${esc(row.bu)}</td><td>${esc(row.line)}</td><td>${esc(dTH(row.date))}</td><td>${row.count}</td></tr>`).join('')}</tbody></table></div>
  </div>`;
  document.body.appendChild(el);
  const close = () => { el.remove(); document.removeEventListener('keydown', onKey); if (returnFocus.isConnected) returnFocus.focus(); };
  const openActionPlan = row => {
    const date = row.dataset.apOpenDate;
    el.remove();
    document.removeEventListener('keydown', onKey);
    REPORT_DATE = date;
    $('#ap-date').value = date;
    $('#ap-line').value = '';
    $('#ap-filter').value = '';
    AP.expandAllLinesOnRender = true;
    go('action-open');
  };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  el.addEventListener('click', e => {
    const row = e.target.closest('.ap-history-open-row');
    if (row) { openActionPlan(row); return; }
    if (e.target === el || e.target.closest('[data-a="close"]')) close();
  });
  el.addEventListener('keydown', e => {
    const row = e.target.closest('.ap-history-open-row');
    if (row && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      openActionPlan(row);
    }
  });
  document.addEventListener('keydown', onKey);
  el.querySelector('[data-a="close"]').focus();
}
function apItem(date, l, n, x){
  const c = CAT[x.tp.cat], a = x.act, st = x.status || 'Open', k = apKey(date, l, x.tp.no);
  const owner = a.owner || (LINFO[l] || {}).leader || '';
  const dueDate = a.due || apDatePlusDays(date, 3);
  const issue = `${x.tp.code} ${x.subtitle} · ${x.title}`;
  const ro = ' disabled';
  const actionText = a.action || '';
  const notes = Array.isArray(x.auditorNotes) ? x.auditorNotes : x.notes;
  const auditorNotes = notes.filter(nt => typeof nt.t === 'string' && nt.t.trim())
    .map(nt => `<div class="ap-auditor-note"><b class="ap-auditor-note-label">Auditor note:</b> ${esc(nt.t)}</div>`)
    .join('');
  const hasPhotos = x.ph.length > 0 || (a.after || []).length > 0;
  const thumbFallback = x.ph.length ? photoSrc(x.ph[0].u, 400) : '';
  const thumbAttributes = x.ph.length ? reportPhotoImageAttributes(x.ph[0].u) : '';
  const fallbackAttribute = x.ph.length && !isStoragePhotoReference(x.ph[0].u)
    ? ` data-fallback-src="${esc(thumbFallback)}"`
    : '';
  const finding = x.ph.length
    ? `<button type="button" class="ap-gallery" data-ap-gallery="${esc(JSON.stringify(x.ph))}" data-cap="${esc(x.tp.code + ' · ' + x.ph[0].by)}" aria-label="${esc(I18N.t('reports.action.viewFindingPhotos', {count:x.ph.length}))}"><img class="ap-gallery-thumb" ${thumbAttributes}${fallbackAttribute} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><svg class="ap-photo-hidden-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="8.5" cy="9" r="1.5"></circle><path d="m21 15-5-5L5 20"></path></svg><span>${esc(x.ph[0].by)}</span>${x.ph.length > 1 ? `<b class="ap-gallery-more">+${x.ph.length - 1}</b>` : ''}</button>`
    : `<span class="none" title="${esc(I18N.t('reports.action.noPhoto'))}" aria-label="${esc(I18N.t('reports.action.noPhoto'))}"><svg class="ap-no-photo-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="8.5" cy="9" r="1.5"></circle><path d="m21 15-5-5L5 20M3 3l18 18"></path></svg></span>`;
  return `<div class="ap-i ro${hasPhotos ? '' : ' no-photos'}" data-ak="${esc(k)}" data-line="${esc(l)}" data-no="${x.tp.no}" data-issue="${esc(issue)}">
    <div><div class="hd"><span class="cd" style="background:${c.color}">${x.tp.code}</span><button type="button" class="ap-detail-trigger" data-ap-detail aria-haspopup="dialog" aria-label="${esc(I18N.t('reports.action.viewDetails', {topic:x.subtitle + ' · ' + x.title}))}">${esc(x.subtitle)} · ${esc(x.title)}</button></div>${auditorNotes ? `<div class="ap-auditor-notes">${auditorNotes}</div>` : ''}
      <template class="ap-detail-template">${x.crit.map(cr => `<div class="ap-detail-item"><span>${esc(cr.text)}</span><b>(${cr.n})</b></div>`).join('')}${notes.filter(nt => nt.t).map(nt => `<div class="ap-detail-note"><b>${esc(nt.by)}:</b> ${esc(nt.t)}</div>`).join('')}</template>
    </div>
    <div class="ap-col"><h5>${esc(I18N.t('reports.action.finding'))}</h5><div class="ap-ph">${finding}</div></div>
    <div class="ap-col af"><h5>${esc(I18N.t('reports.action.afterFix'))}</h5><div class="ap-ph">${afterHTML(a.after, x.tp.code, true)}</div>${a.ext && a.note ? `<div class="nt" style="font-size:12.5px;margin-top:4px">${esc(a.note)}</div>` : ''}</div>
    <div class="ap-f ap-action"><div class="ap-action-input"><textarea data-f="action" placeholder="${esc(I18N.t('reports.action.actionPlaceholder'))}"${ro}>${esc(actionText)}</textarea><button type="button" class="ap-action-more" data-ap-action-more hidden aria-label="${esc(I18N.t('reports.action.showMore'))}" title="${esc(I18N.t('reports.action.showMore'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 7h22L12 18z"></path></svg></button></div>
      <div class="sv">${a.updated ? esc(I18N.t(a.by ? 'reports.action.updatedBy' : 'reports.action.updated', {date:a.updated,by:a.by || ''})) : ''}</div></div>
    <div class="ap-f ap-owner"><div class="row"><input data-f="owner" placeholder="${esc(I18N.t('reports.action.ownerPlaceholder'))}" value="${esc(owner)}"${ro}></div><div class="row"><input type="hidden" data-f="due" value="${esc(dueDate)}"><input type="text" value="${esc(apFormatDate(dueDate))}" title="${esc(I18N.t('reports.action.dueDate'))}" aria-label="${esc(I18N.t('reports.action.dueDate'))}"${ro}><input type="text" value="" title="${esc(I18N.t('reports.action.closedDate'))}" aria-label="${esc(I18N.t('reports.action.closedDate'))}"${ro}></div><div class="row ap-status"><select data-f="status" data-st="${esc(st)}"${ro}>${[['Open','statusOpen'],['In progress','statusProgress'],['Done','statusClose']].map(([value,key]) => `<option value="${value}"${value===st?' selected':''}>${esc(I18N.t('reports.action.'+key))}</option>`).join('')}</select></div></div>
  </div>`;
}
/* รูปหลังแก้ (สูงสุด 5 รูป) */
function afterHTML(list, code, ro){ list = list || [];
  return list.map((u, i) => `<button type="button" data-ph="${esc(isStoragePhotoReference(u) ? u : photoUrl(u))}" data-cap="${esc(code + ' · ' + I18N.t('reports.action.afterFix'))}" ${reportPhotoBackgroundAttributes(u)} aria-label="${esc(I18N.t('reports.action.photoAfterFixAlt', {number:i+1}))}"><svg class="ap-photo-hidden-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="8.5" cy="9" r="1.5"></circle><path d="m21 15-5-5L5 20"></path></svg>${ro ? '' : `<i data-afdel="${i}" title="${esc(I18N.t('reports.action.deletePhoto'))}">×</i>`}</button>`).join('')
    + (ro ? (list.length ? '' : `<span class="none" title="${esc(I18N.t('reports.action.noPhoto'))}" aria-label="${esc(I18N.t('reports.action.noPhoto'))}"><svg class="ap-no-photo-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="8.5" cy="9" r="1.5"></circle><path d="m21 15-5-5L5 20M3 3l18 18"></path></svg></span>`) : list.length < 5 ? `<span class="ap-pk"><label class="ap-add">📷 ${esc(I18N.t('reports.action.takePhoto'))}<input type="file" accept="${IMG_ACCEPT}" capture="environment" data-afadd hidden></label><label class="ap-add">🖼️ ${esc(I18N.t('reports.action.choosePhoto'))}<input type="file" accept="${IMG_ACCEPT}" data-afadd hidden></label></span>` : ''); }
function apAfter(row, list){ const k = row.dataset.ak, a = Object.assign({}, AP.acts.get(k) || {}, {after: list}); AP.acts.set(k, a);
  row.querySelector('.ap-col.af .ap-ph').innerHTML = afterHTML(list, row.querySelector('.cd').textContent); apSave(row, true); }
function apSave(row, now){
  const k = row.dataset.ak; clearTimeout(AP.timers[k]);
  const sv = row.querySelector('.sv'); sv.textContent = I18N.t('reports.action.savePending');
  AP.timers[k] = setTimeout(async () => {
    const v = f => row.querySelector(`[data-f="${f}"]`).value.trim();
    const o = { date: $('#ap-date').value, line: row.dataset.line, topic: +row.dataset.no, issue: row.dataset.issue, action: v('action'), owner: v('owner'), due: v('due'), status: v('status'), by: $('#f-auditor').value.trim() || (isAdmin() ? 'Admin' : ''), after: (AP.acts.get(k) || {}).after || [] };
    try { const r = await call('saveAction', o); const had = (o.after || []).some(u => /^data:/.test(u)); AP.acts.set(k, r); if (had) row.querySelector('.ap-col.af .ap-ph').innerHTML = afterHTML(r.after, row.querySelector('.cd').textContent); sv.textContent = I18N.t('reports.action.saveSucceeded', {date:r.updated || ''}); }
    catch(e) { sv.textContent = I18N.t('reports.action.saveFailed', {error:String(e).replace(/^Error:\s*/, '')}); }
  }, now ? 0 : 700);
}
function apZoom(u, cap){
  const el = document.createElement('div'); el.className = 'scrim';
  const safeUrl = isStoragePhotoReference(u) ? '' : photoUrl(u);
  el.innerHTML = `<div class="modal ap-zoom" role="dialog" aria-modal="true" style="width:min(100%,900px)" data-photo-url="${esc(safeUrl)}" data-photo-caption="${esc(cap)}"><h3>${esc(cap)}</h3><img ${reportPhotoImageAttributes(u)} alt="" loading="lazy" decoding="async">${/^https:\/\//i.test(safeUrl) ? `<div class="note"><a href="${esc(safeUrl)}" target="_blank" rel="noopener" style="color:var(--brand)">${esc(I18N.t('reports.action.openOriginal'))}</a></div>` : ''}<div class="ctl" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" data-a="close">${esc(I18N.t('reports.action.close'))}</button></div></div>`;
  document.body.appendChild(el);
  bindAPZoomDismiss(el);
}
function apZoomGallery(photos, cap){
  const el = document.createElement('div'); el.className = 'scrim';
  el.innerHTML = `<div class="modal ap-zoom" role="dialog" aria-modal="true" style="width:min(100%,900px)" data-gallery-photos="${esc(JSON.stringify(photos))}" data-gallery-caption="${esc(cap)}"><h3>${esc(cap)}</h3><div class="ap-photo-gallery">${photos.map((p, i) => { const safeUrl = isStoragePhotoReference(p.u) ? '' : photoUrl(p.u); return `<figure><img ${reportPhotoImageAttributes(p.u)} alt="${esc(I18N.t('reports.action.finding'))} ${i + 1}" loading="lazy" decoding="async">${p.by ? `<figcaption>${esc(p.by)}</figcaption>` : ''}${/^https:\/\//i.test(safeUrl) ? `<a href="${esc(safeUrl)}" target="_blank" rel="noopener">${esc(I18N.t('reports.action.openOriginal'))}</a>` : ''}</figure>`; }).join('')}</div><div class="ctl" style="justify-content:flex-end;margin-top:10px"><button type="button" class="btn pri" data-a="close">${esc(I18N.t('reports.action.close'))}</button></div></div>`;
  document.body.appendChild(el);
  bindAPZoomDismiss(el);
}

function isStoragePhotoReference(value){
  return typeof value === 'string' && /^storage:\/\/[^/]+\/.+$/.test(value);
}
const REPORT_PHOTO_PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
function reportPhotoImageAttributes(reference){
  if (isStoragePhotoReference(reference)) {
    return `src="${REPORT_PHOTO_PLACEHOLDER}" data-report-photo-ref="${esc(reference)}"`;
  }
  return `src="${esc(photoUrl(reference))}"`;
}
function reportPhotoBackgroundAttributes(reference){
  if (isStoragePhotoReference(reference)) {
    return `data-report-photo-background-ref="${esc(reference)}"`;
  }
  return `data-report-photo-background-url="${esc(photoUrl(reference))}" style="background-image:${esc(cssImageUrl(reference))}"`;
}
let REPORT_PHOTO_LOADER = null;
function ensureReportPhotosLoaded(root){
  return REPORT_PHOTO_LOADER
    ? REPORT_PHOTO_LOADER.loadAll(root || document)
    : Promise.resolve();
}
function initReportPhotoLoader(){
  const pending = new Map();
  const imageLoads = new WeakMap();
  const backgroundLoads = new WeakMap();
  const imageTasks = new WeakMap();
  const backgroundTasks = new WeakMap();
  let flushScheduled = false;
  let imageObserver = null;
  let mutationObserver = null;

  const photoReferenceFor = element =>
    element.getAttribute('data-report-photo-ref') ||
    element.getAttribute('data-report-photo-background-ref') ||
    element.getAttribute('data-report-photo-original-ref') ||
    element.getAttribute('data-report-photo-background-original-ref');

  function loadImageUrl(image, url){
    if (image.src === url && image.complete) {
      return image.naturalWidth > 0
        ? Promise.resolve()
        : Promise.reject(new Error('The audit photo could not be loaded.'));
    }
    const active = imageLoads.get(image);
    if (active && active.url === url) return active.promise;
    let resolveLoad;
    let rejectLoad;
    const loadPromise = new Promise((resolve, reject) => {
      resolveLoad = resolve;
      rejectLoad = reject;
    });
    const finish = error => {
      image.removeEventListener('load', onLoad);
      image.removeEventListener('error', onError);
      if (error) rejectLoad(error);
      else resolveLoad();
    };
    const onLoad = () => finish();
    const onError = () => finish(new Error('The audit photo could not be loaded.'));
    image.addEventListener('load', onLoad);
    image.addEventListener('error', onError);
    const tracked = loadPromise.finally(() => {
      if (imageLoads.get(image)?.promise === tracked) imageLoads.delete(image);
    });
    imageLoads.set(image, {url, promise: tracked});
    image.src = url;
    if (image.complete) {
      if (image.naturalWidth > 0) finish();
      else finish(new Error('The audit photo could not be loaded.'));
    }
    return tracked;
  }

  function loadBackgroundUrl(element, url){
    const active = backgroundLoads.get(element);
    if (active && active.url === url) return active.promise;
    const image = new Image();
    let resolveLoad;
    let rejectLoad;
    const loadPromise = new Promise((resolve, reject) => {
      resolveLoad = resolve;
      rejectLoad = reject;
    });
    const finish = error => {
      image.onload = null;
      image.onerror = null;
      if (error) rejectLoad(error);
      else {
        element.style.backgroundImage = window.NiseUrlSafety.cssImageUrl(url);
        resolveLoad();
      }
    };
    image.onload = () => finish();
    image.onerror = () => finish(new Error('The audit photo could not be loaded.'));
    const tracked = loadPromise.finally(() => {
      if (backgroundLoads.get(element)?.promise === tracked) backgroundLoads.delete(element);
    });
    backgroundLoads.set(element, {url, promise: tracked});
    image.src = url;
    if (image.complete) {
      if (image.naturalWidth > 0) finish();
      else finish(new Error('The audit photo could not be loaded.'));
    }
    return tracked;
  }

  function resolveAfterRefresh(reference){
    return window.NiseSupabase.resolvePhotoUrls([reference], {refresh: true}).then(urls => {
      const url = urls.get(reference);
      if (!url) throw new Error('Supabase did not return a refreshed signed URL for an audit photo.');
      return url;
    });
  }

  function applyImage(element, reference, url){
    const existing = imageTasks.get(element);
    if (existing && existing.reference === reference) return existing.promise;
    const task = (async () => {
      element.setAttribute('data-report-photo-original-ref', reference);
      try {
        await loadImageUrl(element, url);
      } catch (error) {
        await loadImageUrl(element, await resolveAfterRefresh(reference));
      }
    })();
    const tracked = task.finally(() => {
      if (imageTasks.get(element)?.promise === tracked) imageTasks.delete(element);
    });
    imageTasks.set(element, {reference, promise: tracked});
    return tracked;
  }

  function applyBackground(element, reference, url){
    const existing = backgroundTasks.get(element);
    if (existing && existing.reference === reference) return existing.promise;
    const task = (async () => {
      element.setAttribute('data-report-photo-background-original-ref', reference);
      try {
        await loadBackgroundUrl(element, url);
      } catch (error) {
        await loadBackgroundUrl(element, await resolveAfterRefresh(reference));
      }
    })();
    const tracked = task.finally(() => {
      if (backgroundTasks.get(element)?.promise === tracked) backgroundTasks.delete(element);
    });
    backgroundTasks.set(element, {reference, promise: tracked});
    return tracked;
  }

  function waitForExistingImage(image){
    if (!image.currentSrc && !image.src) return Promise.resolve();
    image.loading = 'eager';
    if (image.complete) {
      return image.naturalWidth > 0
        ? Promise.resolve()
        : Promise.reject(new Error('A report image could not be loaded.'));
    }
    return new Promise((resolve, reject) => {
      const finish = error => {
        image.removeEventListener('load', onLoad);
        image.removeEventListener('error', onError);
        if (error) reject(error);
        else resolve();
      };
      const onLoad = () => finish();
      const onError = () => finish(new Error('A report image could not be loaded.'));
      image.addEventListener('load', onLoad);
      image.addEventListener('error', onError);
      if (image.complete) {
        if (image.naturalWidth > 0) finish();
        else finish(new Error('A report image could not be loaded.'));
      }
    });
  }

  async function flush(){
    flushScheduled = false;
    if (!pending.size) return;
    const batch = new Map(pending);
    pending.clear();
    try {
      const urls = await window.NiseSupabase.resolvePhotoUrls([...batch.keys()]);
      const loads = [];
      batch.forEach((elements, reference) => {
        const url = urls.get(reference);
        if (!url) throw new Error('Supabase did not return a signed URL for an audit photo.');
        elements.forEach(element => {
          if (!element.isConnected) return;
          if (element.hasAttribute('data-report-photo-ref')) {
            element.removeAttribute('data-report-photo-ref');
            loads.push(applyImage(element, reference, url));
          } else {
            element.removeAttribute('data-report-photo-background-ref');
            loads.push(applyBackground(element, reference, url));
          }
        });
      });
      await Promise.all(loads);
    } catch (error) {
      window.__showErr('Unable to load audit evidence photos: ' + (error.message || error));
    }
    if (pending.size && !flushScheduled) {
      flushScheduled = true;
      Promise.resolve().then(flush);
    }
  }

  function queue(element){
    const reference = photoReferenceFor(element);
    if (!reference) return;
    if (!isStoragePhotoReference(reference)) {
      element.removeAttribute('data-report-photo-ref');
      element.removeAttribute('data-report-photo-background-ref');
      return;
    }
    if (!pending.has(reference)) pending.set(reference, []);
    pending.get(reference).push(element);
    if (!flushScheduled) {
      flushScheduled = true;
      Promise.resolve().then(flush);
    }
  }

  function observe(element){
    if (!(element instanceof Element) || !photoReferenceFor(element)) return;
    if (imageObserver) imageObserver.observe(element);
    else queue(element);
  }

  function scan(root){
    if (root instanceof Element) observe(root);
    if (!root || typeof root.querySelectorAll !== 'function') return;
    root.querySelectorAll('[data-report-photo-ref], [data-report-photo-background-ref]').forEach(observe);
  }

  async function loadAll(root){
    const rootElement = root instanceof Element ? root : null;
    const references = rootElement && rootElement.matches(
      '[data-report-photo-ref], [data-report-photo-background-ref], [data-report-photo-original-ref], [data-report-photo-background-original-ref]'
    ) ? [rootElement] : [];
    if (root && typeof root.querySelectorAll === 'function') {
      references.push(...root.querySelectorAll(
        '[data-report-photo-ref], [data-report-photo-background-ref], [data-report-photo-original-ref], [data-report-photo-background-original-ref]'
      ));
    }
    const photoRefs = [...new Set(references.map(photoReferenceFor).filter(Boolean))];
    const urls = photoRefs.length
      ? await window.NiseSupabase.resolvePhotoUrls(photoRefs)
      : new Map();
    const photoLoads = references.map(element => {
      const reference = photoReferenceFor(element);
      const url = urls.get(reference);
      if (!url) throw new Error('Supabase did not return a signed URL for an audit photo.');
      if (element.tagName === 'IMG') return applyImage(element, reference, url);
      return applyBackground(element, reference, url);
    });
    const images = rootElement && rootElement.tagName === 'IMG'
      ? [rootElement]
      : root && typeof root.querySelectorAll === 'function'
        ? [...root.querySelectorAll('img')]
        : [];
    const imageLoadsToWait = images.filter(image => !photoReferenceFor(image)).map(waitForExistingImage);
    const backgroundLoadsToWait = root && typeof root.querySelectorAll === 'function'
      ? [...root.querySelectorAll('[data-report-photo-background-url]')].map(element => {
        const url = element.getAttribute('data-report-photo-background-url');
        return url ? loadBackgroundUrl(element, url) : Promise.resolve();
      })
      : [];
    await Promise.all([...photoLoads, ...imageLoadsToWait, ...backgroundLoadsToWait]);
  }

  if ('IntersectionObserver' in window) {
    imageObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        imageObserver.unobserve(entry.target);
        queue(entry.target);
      });
    }, {rootMargin: '160px'});
  }
  if ('MutationObserver' in window && document.body) {
    mutationObserver = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(scan));
    });
    mutationObserver.observe(document.body, {childList: true, subtree: true});
  }
  scan(document.body);
  return {scan, imageObserver, mutationObserver, loadAll};
}

function bindAPZoomDismiss(el){
  const close = () => { el.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-a="close"]')) close(); });
  document.addEventListener('keydown', onKey);
  el.querySelector('[data-a="close"]').focus();
}
function apDetail(button){
  const row = button.closest('.ap-i'), template = row && row.querySelector('.ap-detail-template');
  if (!template) return;
  const el = document.createElement('div'); el.className = 'scrim ap-detail-scrim';
  el.innerHTML = `<div class="modal ap-detail-modal" role="dialog" aria-modal="true" aria-labelledby="ap-detail-title" data-action-key="${esc(row.dataset.ak)}">
    <div class="ap-detail-head"><h3 id="ap-detail-title">${esc(button.textContent.trim())}</h3><button type="button" class="btn sm" data-a="close" aria-label="${esc(I18N.t('reports.action.close'))}">×</button></div>
    <div class="ap-detail-list"></div></div>`;
  el.querySelector('.ap-detail-list').appendChild(template.content.cloneNode(true));
  document.body.appendChild(el);
  const close = () => { el.remove(); document.removeEventListener('keydown', onKey); if (button.isConnected) button.focus(); };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-a="close"]')) close(); });
  document.addEventListener('keydown', onKey);
  el.querySelector('[data-a="close"]').focus();
}
function bindAP(){
  $('#ap-date').value = reportToday();
  syncDateControl('ap-date');
  const photoToggle = $('#ap-photo-toggle');
  photoToggle.checked = AP.showPhotos;
  document.body.classList.toggle('ap-photos-hidden', !AP.showPhotos);
  photoToggle.addEventListener('change', () => {
    AP.showPhotos = photoToggle.checked;
    document.body.classList.toggle('ap-photos-hidden', !AP.showPhotos);
    requestAnimationFrame(() => syncAPActionMore($('#ap-body')));
  });
  window.addEventListener('resize', () => requestAnimationFrame(() => syncAPActionMore($('#ap-body'))));
  bindLinePicker(AP_LINE_PICKER);
  ['ap-date','ap-line','ap-filter'].forEach(id => $('#'+id).addEventListener('change', renderAP));
  $('#ap-body').addEventListener('error', e => {
    const img = e.target.closest('.ap-gallery-thumb');
    if (!img || !img.dataset.fallbackSrc) return;
    const fallback = img.dataset.fallbackSrc;
    img.removeAttribute('data-fallback-src');
    if (img.src !== fallback) img.src = fallback;
  }, true);
  $('#ap-body').addEventListener('scroll', e => {
    if (e.target.matches('.ap-action-input textarea')) syncAPActionMore(e.target.closest('.ap-action-input'));
  }, true);
  $('#ap-body').addEventListener('click', e => {
    const more = e.target.closest('[data-ap-action-more]');
    if (more) {
      const textarea = more.closest('.ap-action-input').querySelector('textarea');
      textarea.scrollBy({top: textarea.clientHeight, behavior: 'smooth'});
      return;
    }
    const lineHeader = e.target.closest('.ap-lh[role="button"]');
    if (lineHeader) {
      const line = lineHeader.closest('.ap-line');
      if (line) {
        const expanded = lineHeader.getAttribute('aria-expanded') === 'true';
        lineHeader.setAttribute('aria-expanded', String(!expanded));
        line.classList.toggle('expanded', !expanded);
        requestAnimationFrame(() => syncAPActionMore(line));
      }
      return;
    }
    const gallery = e.target.closest('[data-ap-gallery]');
    if (gallery) { apZoomGallery(JSON.parse(gallery.dataset.apGallery), gallery.dataset.cap); return; }
    const detail = e.target.closest('[data-ap-detail]');
    if (detail) { apDetail(detail); return; }
    const b = e.target.closest('[data-ph]');
    if (b) apZoom(b.dataset.ph, b.dataset.cap);
  });
  $('#ap-body').addEventListener('keydown', e => {
    const lineHeader = e.target.closest('.ap-lh[role="button"]');
    if (!lineHeader || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    lineHeader.click();
  });
  $('#ap-pdf').addEventListener('click', async () => {
    const t = document.title; document.title = I18N.t('reports.action.printTitle', {line:$('#ap-line').value || I18N.t('reports.period.allLines'),date:$('#ap-date').value});
    document.body.classList.add('print-ap');
    const done = () => { document.body.classList.remove('print-ap'); document.title = t; window.removeEventListener('afterprint', done); };
    try {
      await ensureReportPhotosLoaded($('#ap-body'));
      window.addEventListener('afterprint', done); window.print(); setTimeout(done, 1500);
    } catch (error) {
      done();
      window.__showErr('Unable to prepare Action Plan images for printing: ' + (error.message || error));
    }
  });
}
function bindDaily(){
  $('#d-tabs').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; DR.tab = b.dataset.v;
    $('#d-tabs').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed', String(x===b))); $('#d-sum').hidden = DR.tab !== 'sum'; $('#d-line').hidden = DR.tab !== 'line'; });
  $('#p-daily').addEventListener('click', e => {
    const tablePage = e.target.closest('[data-daily-table-page]');
    if (tablePage) {
      dailyTablePage = Number(tablePage.dataset.dailyTablePage);
      if (renderDailyTablePage) renderDailyTablePage(false);
      return;
    }
    const issuePage = e.target.closest('[data-daily-issue-page]');
    if (issuePage) {
      dailyIssuePage = Number(issuePage.dataset.dailyIssuePage);
      if (renderDailyIssuePage) renderDailyIssuePage(false);
      return;
    }
    const auditorPage = e.target.closest('[data-auditor-kpi-page]');
    if (auditorPage) {
      dailyAuditorKpiPage = Number(auditorPage.dataset.auditorKpiPage);
      if (renderDailyAuditorKpiPage) renderDailyAuditorKpiPage();
      return;
    }
    const chartPage = e.target.closest('[data-daily-chart-page]');
    if (chartPage) {
      dailyKpiChartPage = Number(chartPage.dataset.dailyChartPage);
      if (renderDailyKpiChartPage) renderDailyKpiChartPage();
      return;
    }
    const k = e.target.closest('[data-kpil]'); if (k) { const g = DR.groups.get(k.dataset.kpil); if (g && g.length) kpiModal(g); return; }
    const r = e.target.closest('[data-lr]'); if (r) { $('#lr-date').value = DR.date; $('#lr-line').value = r.dataset.lr; go('line'); return; }
    const c = e.target.closest('[data-da]'); if (c) drModal(c.dataset.da, c.dataset.dc || null);
  });
  $('#p-daily').addEventListener('change', e => {
    const all = e.target.closest('[data-daily-week-all]');
    if (all) {
      DAILY_WEEKLY_CHART_STATE.all = all.checked;
      if (all.checked) DAILY_WEEKLY_CHART_STATE.selected.clear();
      if (renderDailyWeeklyChart) renderDailyWeeklyChart();
      return;
    }
    const line = e.target.closest('[data-daily-week-line]');
    if (!line) return;
    DAILY_WEEKLY_CHART_STATE.all = false;
    if (line.checked) DAILY_WEEKLY_CHART_STATE.selected.add(line.dataset.dailyWeekLine);
    else DAILY_WEEKLY_CHART_STATE.selected.delete(line.dataset.dailyWeekLine);
    if (renderDailyWeeklyChart) renderDailyWeeklyChart();
  });
  $('#d-pdf').addEventListener('click', async () => {
    const t = document.title; document.title = `${rT('reports.daily.exportTitle')} · ${$('#d-date').value || reportToday()}`;
    if (renderDailyTablePage) renderDailyTablePage(true);
    if (renderDailyIssuePage) renderDailyIssuePage(true);
    document.body.classList.add('print-daily');
    let restored = false;
    const done = () => {
      if (restored) return;
      restored = true;
      document.body.classList.remove('print-daily'); document.title = t; window.removeEventListener('afterprint', done);
      if (renderDailyTablePage) renderDailyTablePage(false);
      if (renderDailyIssuePage) renderDailyIssuePage(false);
    };
    try {
      await ensureReportPhotosLoaded($('#p-daily'));
      window.addEventListener('afterprint', done); window.print(); setTimeout(done, 1500);
    } catch (error) {
      done();
      window.__showErr('Unable to prepare Daily Report images for printing: ' + (error.message || error));
    }
  });
}
function gapTable(rows){
  if (!rows.length) return '<div class="empty">ยังไม่มีไลน์ที่มีทั้ง Self และ Master Audit ในช่วงนี้</div>';
  return `<table><thead><tr><th>ไลน์</th><th class="n">Self</th><th class="n">Master</th><th class="n">ห่างกัน</th><th>สถานะ</th></tr></thead><tbody>${
    rows.sort((a,b)=>Math.abs(b.s-b.m)-Math.abs(a.s-a.m)).map(r=>{ const g = r.s-r.m; return `<tr><td><b>${esc(r.line)}</b></td><td class="n">${f1(r.s)}%</td><td class="n">${f1(r.m)}%</td><td class="n"><b>${g>0?'+':''}${f1(g)}</b></td><td>${Math.abs(g)>10?'<span class="tag warn">เกิน 10% · คุยมาตรฐานใหม่</span>':'<span class="tag">เข้าใจตรงกัน</span>'}</td></tr>`; }).join('')
  }</tbody></table>`;
}

/* =================== PAGE 3 : WEEK / MONTH SUMMARY =================== */
const W = { mode: 'week', selectedDate: '', draftDate: '' };
const MS_TARGET = 35;
const kpiCache = {};
function kpis(from, to, options){ const k = from+'|'+to+'|' +(options && options.summary === true ? 'summary' : 'full'); if (!kpiCache[k]) kpiCache[k] = call('getKPI', from, to, options); return kpiCache[k]; }
const periodText = (key, params) => I18N.t('reports.period.' + key, params);
const dmy = s => I18N.formatDate(pd(s), {day:'2-digit', month:'2-digit'});
function periods(mode, anchor = reportToday()){
  const out = [];
  if (mode === 'week') { let m = monday(anchor); for (let i=0;i<34;i++){ const e = addD(m,6), year = localeYear(pd(e)), number = I18N.t('common.weekNumber', {number:fmtInt(isoWeek(m))}), range = pd(m).getFullYear() === pd(e).getFullYear() ? `${dmy(m)}–${dmy(e)}/${year}` : `${dmy(m)}/${localeYear(pd(m))}–${dmy(e)}/${year}`; out.push({from:m, to:e, short:number, label:`${number} · ${dmy(m)}–${dmy(e)}`, head:`${number} · ${range}`}); m = addD(m,-7); } }
  else { const d = pd(anchor); d.setDate(1); for (let i=0;i<18;i++){ const y = d.getFullYear(), mo = d.getMonth(), month = localizedMonth(new Date(y,mo,1), true), year = localeYear(d); const from = ymd(new Date(y,mo,1)), to = ymd(new Date(y,mo+1,0)); out.push({from, to, short:month, label:`${month} ${year}`, head:`${month} ${year} · ${dmy(from)} – ${dmy(to)}`}); d.setMonth(mo-1); } }
  return out;
}
function fillPeriods(){
  if (W.mode === 'week' && !W.selectedDate) W.selectedDate = reportToday();
  W.list = periods(W.mode, W.mode === 'week' ? W.selectedDate : reportToday());
  $('#w-period').innerHTML = W.list.slice(0, W.mode==='week'?26:12).map((p,i)=>`<option value="${i}">${p.label}</option>`).join('');
  $('#w-period').value = '0';
  $('#w-period').hidden = W.mode === 'week';
  $('#w-week-picker').hidden = W.mode !== 'week';
  if (W.mode !== 'week') closeWeekMenu('w');
  else renderWeekPicker('w', W);
}
const weekRangeText = from => {
  const to = addD(from,6), start = pd(from), end = pd(to);
  const range = start.getFullYear() === end.getFullYear() ? `${dmy(from)}–${dmy(to)}/${localeYear(end)}` : `${dmy(from)}/${localeYear(start)}–${dmy(to)}/${localeYear(end)}`;
  return `${I18N.t('common.weekNumber', {number:fmtInt(isoWeek(from))})} · ${range}`;
};
const weekFullDate = value => {
  return I18N.formatDate(pd(value), {day:'numeric', month:'long', year:'numeric'});
};
const isWeekPickerBounded = prefix => prefix === 'home' || prefix === 'w' || prefix === 'ex';
function renderWeekPicker(prefix,state){
  const el = name => $(`#${prefix}-week-${name}`);
  const bounded = isWeekPickerBounded(prefix);
  const today = reportToday();
  const latestWeek = monday(today);
  if (bounded && state.selectedDate > today) state.selectedDate = today;
  if (bounded && state.draftDate > today) state.draftDate = today;
  el('picker').setAttribute('data-i18n-dynamic', '');
  const menu = el('menu');
  el('trigger').setAttribute('aria-label', I18N.t('common.chooseWeek'));
  el('prev').setAttribute('aria-label', I18N.t('common.previousWeek'));
  el('next').setAttribute('aria-label', I18N.t('common.nextWeek'));
  el('next').disabled = bounded && monday(state.selectedDate || today) >= latestWeek;
  menu.setAttribute('aria-label', I18N.t('common.selectWeek'));
  menu.querySelector('[data-week-menu-step="-1"]').setAttribute('aria-label', I18N.t('common.previousWeek'));
  const menuNext = menu.querySelector('[data-week-menu-step="1"]');
  menuNext.setAttribute('aria-label', I18N.t('common.nextWeek'));
  el('days').setAttribute('aria-label', I18N.t('common.selectDate'));
  el('today').querySelector('span').textContent = I18N.t('common.today');
  el('apply').querySelector('span:last-child').textContent = I18N.t('common.selectWeek');
  const from = monday(state.selectedDate || reportToday());
  const label = el('label');
  if (prefix === 'w' || prefix === 'ex') {
    const shortLabel = document.createElement('span');
    shortLabel.className = 'week-period-label-short';
    shortLabel.textContent = I18N.t('common.weekNumber', {number:fmtInt(isoWeek(from))});
    const fullLabel = document.createElement('span');
    fullLabel.className = 'week-period-label-full';
    fullLabel.textContent = weekRangeText(from);
    label.replaceChildren(shortLabel, fullLabel);
  } else {
    label.textContent = weekRangeText(from);
  }
  if (menu.hidden) return;
  const draftFrom = monday(state.draftDate || state.selectedDate || reportToday());
  menuNext.disabled = bounded && draftFrom >= latestWeek;
  const draftTo = addD(draftFrom,6);
  const weekNumber = fmtInt(isoWeek(draftFrom));
  const rangeEnd = `${dmy(draftTo)}/${localeYear(pd(draftTo))}`;
  el('menu-title').textContent = I18N.t('common.weekTitle', {number:weekNumber, from:dmy(draftFrom), to:rangeEnd});
  el('hint').textContent = I18N.t('common.weekHint', {number:weekNumber, from:weekFullDate(draftFrom), to:weekFullDate(draftTo)});
  el('days').innerHTML = Array.from({length:7},(_,i)=>{
    const date = addD(draftFrom,i), d = pd(date), selected = date === state.draftDate, isToday = date === today;
    const weekday = localizedWeekday(d, false);
    const month = localizedMonth(d, true);
    return `<button type="button" class="week-period-day${selected?' is-selected':''}${isToday?' is-today':''}" data-week-date="${date}" data-i18n-dynamic aria-pressed="${selected}" aria-label="${esc(`${weekday}, ${weekFullDate(date)}`)}"${bounded && date > today?' disabled':''}><span class="week-period-day-name">${esc(localizedWeekday(d, true))}</span><b>${fmtInt(d.getDate())}</b><span class="week-period-day-month">${esc(month)} ${localeYear(d)}</span></button>`;
  }).join('');
  if (!menu.hidden) positionWeekMenu(prefix);
}
function positionWeekMenu(prefix){
  const menu = $(`#${prefix}-week-menu`), trigger = $(`#${prefix}-week-trigger`);
  if (menu.hidden) return;
  const rect = trigger.getBoundingClientRect(), width = Math.min(760, window.innerWidth - 24);
  menu.style.width = `${width}px`;
  menu.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))}px`;
  menu.style.top = `${Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - menu.offsetHeight - 12))}px`;
}
function closeWeekMenu(prefix){
  const menu = $(`#${prefix}-week-menu`), picker = $(`#${prefix}-week-picker`);
  menu.hidden = true;
  if (menu.parentElement !== picker) picker.appendChild(menu);
  $(`#${prefix}-week-open`).setAttribute('aria-expanded','false');
}
function openWeekMenu(prefix,state){
  const menu = $(`#${prefix}-week-menu`);
  document.body.appendChild(menu);
  const today = reportToday();
  state.draftDate = state.selectedDate || today;
  if (isWeekPickerBounded(prefix) && state.draftDate > today) state.draftDate = today;
  menu.hidden = false;
  $(`#${prefix}-week-open`).setAttribute('aria-expanded','true');
  renderWeekPicker(prefix,state);
  const selected = $(`#${prefix}-week-days [aria-pressed="true"]`);
  if (selected) selected.focus();
}
function commitWeek(prefix,state,date,refresh){
  const bounded = isWeekPickerBounded(prefix);
  state.selectedDate = bounded && date > reportToday() ? reportToday() : date;
  closeWeekMenu(prefix);
  refresh();
}
function shiftWeek(prefix,state,amount,refresh){
  const bounded = isWeekPickerBounded(prefix);
  const today = reportToday();
  const candidate = addD(state.selectedDate || today, amount*7);
  if (bounded && monday(candidate) > monday(today)) return;
  state.selectedDate = candidate;
  if (!$(`#${prefix}-week-menu`).hidden) state.draftDate = state.selectedDate;
  refresh();
}
function bindWeekPicker(prefix,state,refresh){
  const el = name => $(`#${prefix}-week-${name}`);
  const picker = el('picker'), menu = el('menu');
  el('prev').addEventListener('click',()=>shiftWeek(prefix,state,-1,refresh));
  el('next').addEventListener('click',()=>shiftWeek(prefix,state,1,refresh));
  el('open').addEventListener('click',()=>menu.hidden ? openWeekMenu(prefix,state) : closeWeekMenu(prefix));
  el('today').addEventListener('click',()=>commitWeek(prefix,state,reportToday(),refresh));
  el('apply').addEventListener('click',()=>commitWeek(prefix,state,state.draftDate || state.selectedDate || reportToday(),refresh));
  menu.addEventListener('click',e=>{
    const step = e.target.closest('[data-week-menu-step]');
    if (step) { state.draftDate = addD(state.draftDate || state.selectedDate || reportToday(), Number(step.dataset.weekMenuStep)*7); renderWeekPicker(prefix,state); return; }
    const day = e.target.closest('[data-week-date]');
    if (day && menu.contains(day)) { state.draftDate = day.dataset.weekDate; renderWeekPicker(prefix,state); const selected = $(`#${prefix}-week-days [aria-pressed="true"]`); if (selected) selected.focus(); }
  });
  document.addEventListener('click',e=>{ if (!picker.contains(e.target) && !menu.contains(e.target) && !(e.composedPath && e.composedPath().includes(menu))) closeWeekMenu(prefix); });
  document.addEventListener('keydown',e=>{ if (e.key === 'Escape' && !menu.hidden) { closeWeekMenu(prefix); el('open').focus(); } });
  window.addEventListener('resize',()=>positionWeekMenu(prefix));
  window.addEventListener('scroll',()=>positionWeekMenu(prefix),true);
}
const inQ = (x,q) => x.date >= q.from && x.date <= q.to;
function msOf(rows){ // latest headcount row per line in the period → % multiskill
  const last = latestBy(rows.map(r=>({...r, ts:r.date})), r=>r.line);
  let ms = 0, hc = 0; last.forEach(r => { if (+r.hc > 0) { ms += +r.ms || 0; hc += +r.hc; } });
  return hc ? {pct: ms/hc*100, ms, hc} : null;
}
function avatar(l){
  const info = LINFO[l] || {}, ph = photoUrl(info.image || info.photo);
  const ini = esc((lineLab(l).match(/\d+/)||[lineLab(l).slice(0,2)])[0]);
  return `<span class="av">${ini}${ph ? `<img src="${esc(ph)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`;
}
const photoSrc = v => photoUrl(v);
const photoUrl = v => window.NiseUrlSafety.safeMediaUrl(v);
const cssImageUrl = v => window.NiseUrlSafety.cssImageUrl(v);
const arrow = (d, unit='') => d == null ? '' : `<span class="${d>=0?'up':'down'}">${d>=0?'▲':'▼'}${f1(Math.abs(d))}${unit}</span>`;
const lineArrow = d => d == null ? '' : `<span class="${d>=0?'up':'down'}">${d>=0?'▲':'▼'}${Math.abs(d)}&nbsp;line</span>`;

const SB_RANK_PAGE_SIZE = 7;
let sbRankPage = 0;
const activeBUList = buses => buses.filter(b => effectiveLineModels().some(model => model.bu === b && model.active));
const auditScoreByBUs = (list,buses) => avg(buses.map(b =>
  avg(list.filter(a=>buOf(a.line)===b).map(a=>a.pct)) ?? 0
));
const efficiencyForLine = (line,rawP,kp,p) => {
  const auditEff = avg(rawP.filter(a=>a.line===line).map(a=>parseFloat(a.k.effA)).filter(v=>!isNaN(v)));
  if (auditEff != null) return auditEff;
  const k = kp.filter(r=>r.line===line && inQ(r,p)).map(r=>r.eff).filter(v=>v!=null&&v!==''&&!isNaN(v)).map(Number);
  return avg(k);
};
const efficiencyByBUs = (lines,buses,rawP,kp,p) => {
  const values = lines.map(line => ({bu:buOf(line),eff:efficiencyForLine(line,rawP,kp,p),h1:h1Of(line,rawP)}));
  const byBU = buses.map(b => {
    const rows = values.filter(x=>x.bu===b);
    return {
      eff:avg(rows.map(x=>x.eff).filter(v=>v!=null)),
      h1:avg(rows.map(x=>x.h1).filter(v=>v>0))
    };
  });
  return {
    eff:avg(byBU.map(x=>x.eff ?? 0)),
    h1:avg(byBU.map(x=>x.h1 ?? 0))
  };
};
function renderSBCategoryRows(rows){
  return rows.map(({label,color,value}) =>
    `<div class="sb-cat-row"><span class="sb-cat-label" title="${esc(label)}">${esc(label)}</span><span class="sb-cat-bar"><i style="width:${value??0}%;background:${value!=null?col(value):'transparent'}"></i></span><b class="sb-cat-value">${value!=null?f1(value)+'%':'–'}</b></div>`
  ).join('');
}
function renderSBSummaryGroup(rows, contribution, kind, extraClass='', interactive=true){
  const label = periodText(kind==='process'?'processHelpTitle':'metricHelpTitle');
  const value = contribution!=null ? f1(contribution)+'%' : '–';
  const tag = interactive ? 'button' : 'div';
  const attrs = interactive
    ? `type="button" data-sb-cat-help="${kind}" title="${esc(label)}" aria-label="${esc(label)}"`
    : `role="group" aria-label="${esc(`${label}: ${value}`)}"`;
  return `<div class="sb-cat-group ${extraClass}"><div class="sb-cat-rows">${renderSBCategoryRows(rows)}</div><${tag} class="sb-cat-summary" ${attrs}><svg viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 0 C13 0 5 35 14 50 C5 65 13 100 2 100"/></svg><b>${value}</b></${tag}></div>`;
}
function renderSBRank(st){
  const pageCount = Math.ceil(st.length/SB_RANK_PAGE_SIZE);
  sbRankPage = Math.min(sbRankPage, Math.max(0, pageCount-1));
  const start = sbRankPage*SB_RANK_PAGE_SIZE;
  const rows = st.slice(start, start+SB_RANK_PAGE_SIZE).map((x,i)=>{
    const msActual = x.ms ? f2Compact(x.ms.ms) : '';
    const msRatio = x.ms ? `${msActual} / ${Math.round(x.ms.hc)}` : '–';
    const msPct = x.ms
      ? `<b class="${x.ms.pct>=MS_TARGET?'ok-t':'ng-t'}"><span class="ms-pct-full">${f2(x.ms.pct)} %</span><span class="ms-pct-short" title="${esc(f2(x.ms.pct)+' %')}">${f1(x.ms.pct)}%</span></b>`
      : '<b>–</b>';
    const eff = x.eff!=null ? f1(x.eff)+'%' : '–';
    const neutralIndicator = `<span class="latest-neutral" aria-label="${esc(periodText('noDifference'))}"></span>`;
    const diff = x.eff!=null&&x.h1!=null ? arrow(x.eff-x.h1) : neutralIndicator;
    const h1Tip = x.h1!=null ? `H1 ${f1(x.h1)}%` : periodText('noH1');
    const ef = `<span class="eff-h1-value" title="${esc(h1Tip)}" aria-label="${esc(`${eff}, ${h1Tip}`)}"><b>${eff}</b>${diff}</span>`;
    const latest = x.latest!=null ? f1(x.latest)+'%' : '–';
    const latestDelta = x.latest!=null&&x.a!=null ? x.latest-x.a : null;
    const latestDiff = latestDelta==null ? neutralIndicator : Math.round(latestDelta*100)/100===0
      ? neutralIndicator
      : arrow(latestDelta);
    const latestTip = x.latestDate ? periodText('latestAudit', {date:dmy(x.latestDate)}) : periodText('noLatestAudit');
    const lineLabel = `${x.l} ${LINFO[x.l]?.leader||'–'}`;
    return `<tr><td class="rk">${start+i+1}</td><td><button type="button" class="who sb-rank-line-trigger" data-sb-rank-line="${esc(x.l)}" title="${esc(lineLabel)}" aria-label="${esc(lineLabel)}">${avatar(x.l)}<div><b>${esc(x.l)}</b><small>${esc(LINFO[x.l]?.leader||'–')}</small></div></button></td><td class="sc-big">${x.a!=null?f1(x.a):'–'}</td><td class="latest-score" title="${latestTip}">${latest}${latestDiff}</td><td class="n ms-ratio">${msRatio}</td><td class="n ms-percent">${msPct}</td><td class="rt eff-h1">${ef}</td></tr>`;
  }).join('');
  const rangeParams = {from:fmtInt(start+1),to:fmtInt(Math.min(start+SB_RANK_PAGE_SIZE,st.length)),total:fmtInt(st.length)};
  const range = st.length ? periodText('showingRange', rangeParams) : periodText('noLines');
  const rangeShort = st.length ? periodText('showingRangeShort', rangeParams) : periodText('noLines');
  const pager = pageCount > 1 ? `<div class="sb-rank-pages">
    <button type="button" class="btn sm" data-sb-rank-page="-1" aria-label="${esc(periodText('previous'))}" ${sbRankPage===0?'disabled':''}><span class="sb-rank-page-full">${esc(periodText('previous'))}</span><span class="sb-rank-page-short" aria-hidden="true">&lt;</span></button>
    <span class="sb-rank-page-no">${esc(periodText('pageOf', {current:sbRankPage+1,total:pageCount}))}</span>
    <button type="button" class="btn sm" data-sb-rank-page="1" aria-label="${esc(periodText('next'))}" ${sbRankPage===pageCount-1?'disabled':''}><span class="sb-rank-page-full">${esc(periodText('next'))}</span><span class="sb-rank-page-short" aria-hidden="true">&gt;</span></button>
  </div>` : '';
  const rankHeader = (key, shortKey, className='n') => {
    const label = periodText(key);
    return `<th class="${className}" aria-label="${esc(label)}"><span class="sb-rank-th-full">${esc(label)}</span><span class="sb-rank-th-short" aria-hidden="true">${esc(periodText(shortKey))}</span></th>`;
  };
  $('#sb-rank').innerHTML = `<table><thead><tr><th class="n">#</th><th>${esc(periodText('line'))}</th>${rankHeader('average','averageShort')}${rankHeader('latest','latestShort')}${rankHeader('multiSkill','multiSkillShort')}<th class="n">%</th>${rankHeader('effVsH1','effVsH1Short','rt eff-h1')}</tr></thead><tbody>${rows}</tbody></table>
    <div class="sb-rank-footer"><span><span class="sb-rank-range-full">${range}</span><span class="sb-rank-range-short">${rangeShort}</span></span>${pager}</div>`;
  const rank = $('#sb-rank');
  if (!rank.dataset.lineModalBound) {
    rank.dataset.lineModalBound = 'true';
    rank.addEventListener('click',event=>{
      const button = event.target.closest('[data-sb-rank-line]');
      if (button) openSBRankLineModal(button.dataset.sbRankLine,button);
    });
  }
  $('#sb-rank').querySelectorAll('[data-sb-rank-page]').forEach(button=>{
    button.addEventListener('click',()=>{
      sbRankPage += Number(button.dataset.sbRankPage);
      renderSBRank(st);
    });
  });
}
function openSBRankLineModal(line,returnFocus){
  const state = W.sr;
  if (!state) return;
  const summaryMetrics = [
    ['summaryEfficiency','effHit','#1F4E78',W_EFF],
    ['summaryQuality','qHit','#B5531C',W_Q],
    ['summaryPTP','ptpHit','#5A3EA0',W_PTP]
  ];
  const renderChart = (heading,records) => {
    const mean = selector => {
      const values = records.map(selector).filter(value=>value!=null&&!isNaN(value));
      return values.length ? avg(values) : null;
    };
    const categoryRows = CATS.map(category=>({
      label:tCat(category)[0],
      color:CAT_COL[category.key],
      value:mean(a=>a.hit[category.key])
    }));
    const metricRows = summaryMetrics.map(([label,key,color])=>({
      label:periodText(label),
      color,
      value:mean(a=>a[key])
    }));
    const processPct = mean(a=>a.procPct);
    const processContribution = processPct==null ? null : processPct*W_PROC/100;
    const metricContribution = records.length
      ? summaryMetrics.reduce((total,[,key,,weight])=>total+(mean(a=>a[key] ?? 0) ?? 0)*weight/100,0)
      : null;
    return `<section class="sb-line-auditor-chart"><h4 class="sb-line-auditor-title">${esc(heading)}</h4>${renderSBSummaryGroup(categoryRows,processContribution,'process','',false)}${renderSBSummaryGroup(metricRows,metricContribution,'metrics','sb-cat-extra',false)}</section>`;
  };
  const averageRecords = state.cur.filter(a=>a.line===line);
  const auditorRecords = new Map();
  state.rawP.filter(a=>a.line===line).forEach(record=>{
    const name = String(record.auditor || '').trim();
    if (!name) return;
    const key = name.toLowerCase();
    if (!auditorRecords.has(key)) auditorRecords.set(key,{name,records:[]});
    auditorRecords.get(key).records.push(record);
  });
  const auditors = [...auditorRecords.values()].sort((a,b)=>a.name.localeCompare(b.name,undefined,{sensitivity:'base'}));
  const charts = auditors.length > 1
    ? [renderChart(periodText('average'),averageRecords),...auditors.map(auditor=>renderChart(auditor.name,auditor.records))]
    : auditors.length === 1
      ? [renderChart(auditors[0].name,auditors[0].records)]
      : [renderChart(periodText('average'),averageRecords)];
  const leader = LINFO[line]?.leader || '–';
  const period = state.p.head || `${state.p.from} – ${state.p.to}`;
  const subtitle = [leader,period].filter(Boolean).join(' · ');
  const body = `<div class="sb-line-auditor-summaries">${charts.join('')}</div>`;
  document.querySelectorAll('.scrim.sb-rank-line-scrim').forEach(modal=>modal.remove());
  const scrim = document.createElement('div');
  scrim.className = 'scrim sb-rank-line-scrim';
  const sizeClass = charts.length===1 ? ' is-single' : '';
  scrim.innerHTML = `<div class="modal sb-rank-line-modal${sizeClass}" role="dialog" aria-modal="true" aria-labelledby="sb-rank-line-title"><div class="manage-modal-head"><div><h3 id="sb-rank-line-title">${esc(line)}</h3><div class="sub" style="margin:0">${esc(subtitle)}</div></div><button type="button" class="btn sm" data-a="close" aria-label="${esc(I18N.t('reports.common.close'))}">×</button></div>${body}</div>`;
  document.body.appendChild(scrim);
  const close = () => {
    scrim.remove();
    document.removeEventListener('keydown',onKey);
    if (returnFocus?.isConnected) returnFocus.focus();
  };
  const onKey = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  };
  scrim.addEventListener('click',event=>{
    if (event.target===scrim || event.target.closest('[data-a="close"]')) close();
  });
  document.addEventListener('keydown',onKey);
  scrim.querySelector('[data-a="close"]').focus();
}

function mountPeriodTrendRow(){
  let dailyCard = $('#w-trend')?.closest('.card');
  if (!dailyCard) {
    const lineFilter = $('#w-line');
    dailyCard = lineFilter?.closest('.card');
  }
  if (dailyCard && !$('#w-trend')) {
    dailyCard.innerHTML = `<div class="card-h"><div><h2>${esc(periodText('performanceTrend'))}</h2></div><div class="period-trend-controls"><div class="seg period-trend-mode" id="w-trend-mode"><button type="button" data-trend-mode="bu" aria-pressed="${PERIOD_TREND.mode==='bu'}">${esc(periodText('bu'))}</button><button type="button" data-trend-mode="line" aria-pressed="${PERIOD_TREND.mode==='line'}">${esc(periodText('line'))}</button></div><details class="period-trend-line-picker" id="w-trend-line-picker" hidden><summary data-period-trend-line-label>${esc(periodText('allLines'))}</summary><div class="period-trend-line-menu"></div></details><details class="period-trend-bu-picker period-trend-line-picker" id="w-line"><summary data-period-trend-bu-label>${esc(periodText('allBUs'))}</summary><div class="period-trend-line-menu"></div></details></div></div><div class="chart" id="w-trend"></div>`;
  }
  if (!$('#w-trend')) return;
  const weeklyCard = $('#sb-trend')?.closest('.sb-card');
  const paretoCard = $('#w-pareto')?.closest('.card');
  weeklyCard?.remove();
  let row = $('#period-trend-row');
  if (!row) {
    row = document.createElement('div');
    row.id = 'period-trend-row';
    row.className = 'period-trend-row';
    dailyCard.parentElement.insertBefore(row, dailyCard);
  }
  if (dailyCard.parentElement !== row) row.append(dailyCard);
  if (paretoCard && paretoCard.parentElement !== row) row.append(paretoCard);
  if (!row.dataset.paretoBound) {
    row.dataset.paretoBound = 'true';
    row.addEventListener('click', event=>{
      const help = event.target.closest('[data-pareto-help]');
      if (help) {
        event.preventDefault();
        openParetoHelp(help);
        return;
      }
      const bar = event.target.closest('[data-pareto-index]');
      if (!bar) return;
      const item = PERIOD_PARETO.items[Number(bar.dataset.paretoIndex)];
      if (item) openParetoDetail(item,bar);
    });
    row.addEventListener('keydown', event=>{
      const bar = event.target.closest('[data-pareto-index]');
      if (!bar || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      const item = PERIOD_PARETO.items[Number(bar.dataset.paretoIndex)];
      if (item) openParetoDetail(item,bar);
    });
  }
  const title = dailyCard.querySelector('.card-h h2');
  if (title) title.textContent = periodText('performanceTrend');
  observePeriodTrendPareto();
  const mode = dailyCard.querySelector('#w-trend-mode');
  if (mode && !mode.dataset.bound) {
    mode.dataset.bound = 'true';
    mode.addEventListener('click', e=>{
      const button = e.target.closest('[data-trend-mode]');
      if (!button || button.dataset.trendMode === PERIOD_TREND.mode) return;
      PERIOD_TREND.mode = button.dataset.trendMode;
      syncPeriodTrendMode();
      renderPeriod();
    });
  }
  syncPeriodTrendMode();
  dailyCard.querySelector('#w-trend-mode [data-trend-mode="bu"]').textContent = periodText('bu');
  dailyCard.querySelector('#w-trend-mode [data-trend-mode="line"]').textContent = periodText('line');
  const lineLabel = dailyCard.querySelector('[data-period-trend-line-label]');
  if (lineLabel && !lineLabel.title) lineLabel.textContent = periodText('allLines');
  const buLabel = dailyCard.querySelector('[data-period-trend-bu-label]');
  if (buLabel && !buLabel.title) buLabel.textContent = periodText('allBUs');
}

function syncPeriodTrendLinePicker(lines, averages = new Map(), series = new Map()){
  const picker = $('#w-trend-line-picker');
  if (!picker) return;
  if (PERIOD_TREND.mode !== 'line') {
    picker.remove();
    return;
  }
  picker.hidden = false;
  const menu = picker.querySelector('.period-trend-line-menu');
  const menuScrollTop = menu.scrollTop;
  const available = [...lines];
  const scope = `${CUR_BU}|${SHOW_ALL_AUDIT_LINES}`;
  if (PERIOD_TREND.selectionScope !== scope) {
    PERIOD_TREND.selectionScope = scope;
    PERIOD_TREND.selectedLines.clear();
    available.forEach(line=>PERIOD_TREND.selectedLines.add(line));
  } else {
    [...PERIOD_TREND.selectedLines].forEach(line=>{
      if (!available.includes(line)) PERIOD_TREND.selectedLines.delete(line);
    });
  }
  const allSelected = available.length > 0 && PERIOD_TREND.selectedLines.size === available.length;
  menu.innerHTML = `<label><input type="checkbox" data-period-trend-all${allSelected?' checked':''}>${esc(periodText('allLines'))}</label>` +
    available.map(line=>{
      const average = averages.get(line);
      const suffix = average != null ? ` (${f1(average)}%)` : '';
      return `<label><input type="checkbox" data-period-trend-line="${esc(line)}"${PERIOD_TREND.selectedLines.has(line)?' checked':''}><span>${esc(line)}${esc(suffix)}</span>${miniTrendSVG(series.get(line)||[])}</label>`;
    }).join('');
  requestAnimationFrame(()=>{ menu.scrollTop = menuScrollTop; });
  const label = picker.querySelector('[data-period-trend-line-label]');
  if (label) {
    const names = [...PERIOD_TREND.selectedLines].map(lineLab);
    const text = allSelected ? periodText('allLines') : names.length ? periodText('chooseLinesCount', {count:names.length}) : periodText('chooseLines');
    label.textContent = text;
    label.title = names.join(', ');
    label.setAttribute('aria-label', names.length ? `${text}: ${names.join(', ')}` : text);
  }
  if (!picker.dataset.bound) {
    picker.dataset.bound = 'true';
    menu.addEventListener('change', e=>{
      const all = e.target.closest('[data-period-trend-all]');
      if (all) {
        PERIOD_TREND.selectedLines.clear();
        if (all.checked) available.forEach(line=>PERIOD_TREND.selectedLines.add(line));
        syncPeriodTrendLinePicker(available, PERIOD_TREND.lineAverages, PERIOD_TREND.lineSeries);
        renderPeriod();
        return;
      }
      const input = e.target.closest('[data-period-trend-line]');
      if (!input) return;
      if (input.checked) PERIOD_TREND.selectedLines.add(input.dataset.periodTrendLine);
      else PERIOD_TREND.selectedLines.delete(input.dataset.periodTrendLine);
      if (PERIOD_TREND.selectedLines.size === available.length) {
        PERIOD_TREND.selectedLines.clear();
        available.forEach(line=>PERIOD_TREND.selectedLines.add(line));
      }
      syncPeriodTrendLinePicker(available, PERIOD_TREND.lineAverages, PERIOD_TREND.lineSeries);
      renderPeriod();
    });
  }
}

function syncPeriodTrendHeight(){
  const trendCard = $('#w-trend')?.closest('.card');
  const paretoCard = $('#w-pareto')?.closest('.card');
  if (!trendCard || !paretoCard) return;
  const height = Math.ceil(paretoCard.getBoundingClientRect().height);
  if (height > 0) {
    trendCard.style.height = `${height}px`;
    trendCard.style.minHeight = `${height}px`;
  }
}

function observePeriodTrendPareto(){
  const paretoCard = $('#w-pareto')?.closest('.card');
  if (!paretoCard) return;
  if (PERIOD_TREND.paretoObserver) PERIOD_TREND.paretoObserver.disconnect();
  syncPeriodTrendHeight();
  if ('ResizeObserver' in window) {
    PERIOD_TREND.paretoObserver = new ResizeObserver(syncPeriodTrendHeight);
    PERIOD_TREND.paretoObserver.observe(paretoCard);
  }
}

function syncPeriodTrendMode(){
  document.querySelectorAll('#w-trend-mode [data-trend-mode]').forEach(button=>{
    button.setAttribute('aria-pressed', String(button.dataset.trendMode===PERIOD_TREND.mode));
  });
  const controls = $('#w-trend-mode')?.parentElement;
  if (PERIOD_TREND.mode !== 'line') {
    $('#w-trend-line-picker')?.remove();
    return;
  }
  if (PERIOD_TREND.mode==='line' && controls && !$('#w-trend-line-picker')) {
    const picker = document.createElement('details');
    picker.id = 'w-trend-line-picker';
    picker.className = 'period-trend-line-picker';
    picker.innerHTML = `<summary data-period-trend-line-label>${esc(periodText('allLines'))}</summary><div class="period-trend-line-menu"></div>`;
    controls.insertBefore(picker, $('#w-line'));
  }
}

function syncPeriodBUFilter(){
  let picker = $('#w-line');
  if (!picker) return;
  if (picker.tagName === 'SELECT') {
    const details = document.createElement('details');
    details.id = 'w-line';
    details.className = 'period-trend-bu-picker period-trend-line-picker';
    details.innerHTML = `<summary data-period-trend-bu-label>${esc(periodText('allBUs'))}</summary><div class="period-trend-line-menu"></div>`;
    picker.replaceWith(details);
    picker = details;
  }
  const available = buList().filter(b=>!isVer(b));
  const scope = 'period-trend';
  if (PERIOD_TREND.selectedBUScope !== scope) {
    PERIOD_TREND.selectedBUScope = scope;
    PERIOD_TREND.selectedBUs.clear();
    available.forEach(b=>PERIOD_TREND.selectedBUs.add(b));
  }
  const menu = picker.querySelector('.period-trend-line-menu');
  const menuScrollTop = menu.scrollTop;
  const allSelected = available.length > 0 && PERIOD_TREND.selectedBUs.size === available.length;
  const buSeries = PERIOD_TREND.buSeries;
  menu.innerHTML = `<label><input type="checkbox" data-period-trend-bu-all${allSelected?' checked':''}>${esc(periodText('allBUs'))}</label>` +
    available.map(b=>{
      const average = PERIOD_TREND.buAverages.get(b);
      const suffix = average != null ? ` (${f1(average)}%)` : '';
      return `<label><input type="checkbox" data-period-trend-bu="${esc(b)}"${PERIOD_TREND.selectedBUs.has(b)?' checked':''}><span>${esc(buName(b))}${esc(suffix)}</span>${miniTrendSVG(buSeries.get(b)||[])}</label>`;
    }).join('');
  requestAnimationFrame(()=>{ menu.scrollTop = menuScrollTop; });
  const label = picker.querySelector('[data-period-trend-bu-label]');
  if (label) {
    label.textContent = allSelected ? periodText('allBUs') : [...PERIOD_TREND.selectedBUs].join(', ') || periodText('chooseBU');
    label.title = '';
  }
  if (!picker.dataset.bound) {
    picker.dataset.bound = 'true';
    menu.addEventListener('change', e=>{
      const all = e.target.closest('[data-period-trend-bu-all]');
      if (all) {
        PERIOD_TREND.selectedBUs.clear();
        if (all.checked) available.forEach(b=>PERIOD_TREND.selectedBUs.add(b));
      } else {
        const input = e.target.closest('[data-period-trend-bu]');
        if (!input) return;
        if (input.checked) PERIOD_TREND.selectedBUs.add(input.dataset.periodTrendBu);
        else PERIOD_TREND.selectedBUs.delete(input.dataset.periodTrendBu);
      }
      if (PERIOD_TREND.selectedBUs.size === available.length) {
        PERIOD_TREND.selectedBUs.clear();
        available.forEach(b=>PERIOD_TREND.selectedBUs.add(b));
      }
      syncPeriodBUFilter();
      renderPeriod();
    });
  }
}

function mountPeriodSummaryHeatRow(){
  const summarySlide = $('#sr-slide');
  const heatCard = $('#w-heat').closest('.card');
  heatCard?.classList.add('sr-strength-card');
  let row = $('#period-summary-heat-row');
  if (!row) {
    row = document.createElement('div');
    row.id = 'period-summary-heat-row';
    row.className = 'period-summary-heat-row';
    summarySlide.parentElement.insertBefore(row, summarySlide);
  }
  row.append(summarySlide, heatCard);
}

function renderTopStrengths(rawP,p){
  const box = $('#w-heat');
  if (!box) return;
  if (!box.dataset.top5HelpBound) {
    box.dataset.top5HelpBound='true';
    box.addEventListener('click',e=>{
      const help=e.target.closest('[data-top5-help]');
      if(help){e.stopPropagation();openTop5Help(help.dataset.top5Help,help);}
      const strength=e.target.closest('[data-sr-strength]');
      if(strength){e.stopPropagation();openSrStrengthDetail(strength);}
    });
  }
  const strengths = TOPICS.map(tp => {
    const linePass = {};
    let pass = 0, available = 0;
    const itemPass = [];
    rawP.forEach(a => {
      for (let i=tp.first; i<tp.first+tp.n; i++) {
        if (+a.scores[i]===1 || +a.scores[i]===0) available++;
        if (+a.scores[i]===1) {
          pass++;
          linePass[a.line] = (linePass[a.line] || 0)+1;
          itemPass[i] = (itemPass[i] || 0)+1;
        }
      }
    });
    const pct = available ? pass/available*100 : 0;
    const mostLine = Object.entries(linePass).sort((a,b)=>b[1]-a[1])[0]?.[0];
    const bestItem = Object.entries(itemPass).sort((a,b)=>b[1]-a[1])[0]?.[0];
    return {tp,pct,pass,available,linePass,itemPass,mostLine,bestItem:bestItem == null ? null : Number(bestItem)};
  }).filter(x=>x.available).sort((a,b)=>b.pct-a.pct||b.pass-a.pass).slice(0,5);
  W.srStrengths=strengths;
  const rows = strengths.length ? strengths.map((x,i)=>{
    const label = topicLab(x.tp);
    const cat = CATS.find(c=>c.key===x.tp.cat);
    const pct = f1(x.pct);
    const lineCount = Object.keys(x.linePass).length;
    const note = x.bestItem!=null ? tCriterion(ITEMS[x.bestItem]) : label[2]?.[0];
    const colors=['#2E7D4E','#1A4593','#5A3EA0','#B5531C','#127A86'];
    return `<button type="button" class="sr-fi sr-fi-trigger sr-strength-item" data-sr-strength="${i}" aria-haspopup="dialog" aria-label="${esc(label[0])} · ${esc(pct)}%">
      <span class="no" style="background:${colors[i]}">${i+1}</span>
      <div class="bd"><div class="tt"><b>${esc(label[0])}</b><span class="ct" style="background:${cat?CAT_COL[cat.key]:'#7a8698'}">${esc(x.tp.cat)}</span></div>
      <div class="mt">${esc(ST('topStrengthSummary',{pct,pass:x.pass,lines:lineCount,most:x.mostLine||'–'}))}</div>
      <div class="cr">• ${esc(note||label[0])}</div></div>
    </button>`;
  }).join('') : `<div class="empty">${esc(ST('noData'))}</div>`;
  box.innerHTML = `<div class="sr-strength-box"><h4><span class="sr-card-title">${esc(ST('strengthTitle'))} · ${esc(srNext(p))}</span><button type="button" class="sr-card-help" data-top5-help="strengths" aria-label="${esc(ST('strengthsHelpTitle'))}" title="${esc(ST('howCalculated'))}">?</button></h4><div class="sr-fx sr-fx-compact sr-strength-list">${rows}</div></div>`;
}

async function renderPeriod(){
  sbRankPage = 0;
  mountPeriodTrendRow();
  mountPeriodSummaryHeatRow();
  syncPeriodBUFilter();
  const idx = +$('#w-period').value || 0, p = W.list[idx], prev = W.list[idx+1];
  const queryFrom = prev ? prev.from : p.from;
  const type = AUDIT_TYPE, today = reportToday();
  ['#sb-rank','#sb-trend','#sb-kpis','#sb-cat','#sb-grade','#w-trend','#w-heat','#w-pareto'].forEach(s=>{
    const el = $(s);
    if (el) el.innerHTML=i18nEmpty('common.loading');
  });
  const summaryOptions = {summary: true};
  let all, kp;
  try { [all, kp] = await Promise.all([audits(queryFrom, p.to, summaryOptions), kpis(queryFrom, p.to, summaryOptions)]); } catch(e) { $('#sb-rank').innerHTML = loadErrorEmpty(e); return; }
  const uniq = lineDays(all);
  const scopedAudits = uniq.filter(a=>OK_TYPE(a.type) && inBU(a.line) && isReportLine(a.line));
  const cur = scopedAudits.filter(a=>inQ(a,p)), old = prev ? scopedAudits.filter(a=>inQ(a,prev)) : [];
  const kCur = kp.filter(r=>inQ(r,p) && isReportLine(r.line)), kOld = prev ? kp.filter(r=>inQ(r,prev) && isReportLine(r.line)) : [];
  const auditedLines = [...new Set(cur.map(a=>a.line).filter(l=>inBU(l)&&isReportLine(l)))];
  const lines = SHOW_ALL_AUDIT_LINES
    ? [...new Set([...configuredReportLines(), ...auditedLines])]
    : [...new Set([...BL(), ...auditedLines])];
  const effOf = (kr, ar) => { const k = kr.map(r=>r.eff).filter(v=>v!=null&&v!==''&&!isNaN(v)).map(Number); return k.length ? avg(k) : avg(ar.map(a=>parseFloat(a.k.effA)).filter(v=>!isNaN(v))); };
  /* H1 / Multi-skill: ค่าที่กรอกในหัวตารางประเมิน (ล่าสุดของไลน์) → ถ้าไม่มีใช้ชีต Lines / LineKPI */
  const rawP = perAuditor(all.filter(a => OK_TYPE(a.type) && inBU(a.line) && isReportLine(a.line) && inQ(a,p)));
  const TG = avg(lines.map(l=>LINFO[l]?.target).filter(v=>v>0));

  // ---- header
  $('#sb-pill').textContent = periodText(W.mode==='week' ? 'weeklySummary' : 'monthlySummary');
  $('#sb-bu').textContent = ' : ' + (CUR_BU || periodText('allBU'));
  $('#sb-sub').textContent = periodText('scopeSubtitle', {
    buPrefix:CUR_BU ? `${periodText('bu')} ${CUR_BU} · ` : '',
    lineCount:periodText('lineCount', {count:lines.length}),
    assessmentCount:periodText('assessmentCount', {count:cur.length})
  });
  const trendTitle = $('#sb-trend .sb-h');
  if (trendTitle) trendTitle.innerHTML = `${esc(periodText('trend'))}<span id="sb-trend-t">${esc(periodText(W.mode==='month' ? 'trendMonthly' : 'trendWeekly', {count:W.mode==='month' ? 6 : 8}))}</span> ${esc(periodText('trendAllLines'))}`;
  const paretoCard = $('#w-pareto').closest('.card');
  const paretoHeading = paretoCard?.querySelector('.card-h h2');
  const paretoSubtitle = paretoCard?.querySelector('.card-h .note');
  const paretoHeader = paretoCard?.querySelector('.card-h');
  if (paretoHeading) paretoHeading.textContent = periodText('paretoTitle');
  if (paretoSubtitle) paretoSubtitle.remove();
  let paretoHelp = paretoHeader?.querySelector('[data-pareto-help]');
  if (paretoHeader && !paretoHelp) {
    paretoHelp = document.createElement('button');
    paretoHelp.type = 'button';
    paretoHelp.className = 'sr-card-help';
    paretoHelp.dataset.paretoHelp = '';
    paretoHelp.setAttribute('aria-haspopup','dialog');
    paretoHelp.textContent = '?';
    paretoHeader.append(paretoHelp);
  }
  if (paretoHelp) {
    paretoHelp.setAttribute('aria-label',periodText('paretoHelpTitle'));
    paretoHelp.title = periodText('paretoHelpTitle');
  }

  // ---- ranking
  const latestCur = latestBy(cur, x=>x.line);
  const st = lines.map(l => {
    const a = avg(cur.filter(x=>x.line===l).map(x=>x.pct)), b = avg(old.filter(x=>x.line===l).map(x=>x.pct));
    const kr = kCur.filter(r=>r.line===l), eff = effOf(kr, cur.filter(x=>x.line===l));
    const latest = latestCur.get(l);
    return {l, a, b, n:cur.filter(x=>x.line===l).length, latest: latest?.pct ?? null, latestDate: latest?.date || '', ms: msA(rawP.filter(x=>x.line===l)) || msOf(kr), eff, h1: h1Of(l, rawP)};
  }).sort((x,y)=>
    (y.a ?? -1) - (x.a ?? -1)
    || lineNumber(x.l) - lineNumber(y.l)
    || x.l.localeCompare(y.l, undefined, {numeric:true,sensitivity:'base'})
  );
  renderSBRank(st);

  // ---- KPI tiles
  const auditBUs = SHOW_ALL_AUDIT_LINES
    ? buList().filter(b => scopedAudits.some(a=>buOf(a.line)===b))
    : activeBUList(buList().filter(b=>CUR_BU?b===CUR_BU:!isVer(b)));
  const A = auditScoreByBUs(cur,auditBUs), B = prev ? auditScoreByBUs(old,auditBUs) : null;
  const scopedLines = SHOW_ALL_AUDIT_LINES
    ? (CUR_BU ? lineModelsForBU(CUR_BU, false) : effectiveLineModels().filter(model => !isVer(model.bu)))
    : activeLineModels(CUR_BU).filter(model => CUR_BU || !isVer(model.bu));
  const submittedLines = new Set(cur.map(a=>a.line).filter(line =>
    scopedLines.some(model => sameLine(line, lineModelName(model)))
  ));
  const expected = scopedLines.length, sent = submittedLines.size, rate = expected ? sent/expected*100 : 0;
  const previousSubmittedLines = prev ? new Set(old.map(a=>a.line).filter(line =>
    scopedLines.some(model => sameLine(line, lineModelName(model)))
  )) : null;
  const previousSent = previousSubmittedLines?.size ?? null;
  const efficiency = efficiencyByBUs(lines,auditBUs,rawP,kp,p);
  const E = efficiency.eff, H1 = efficiency.h1;
  const scopedKCur = kCur.filter(r=>inBU(r.line));
  const MS = msA(rawP) || msOf(scopedKCur) || {pct:0,ms:0,hc:0};
  $('#sb-kpis').innerHTML = `
    <div class="sb-kpi"><div class="v" style="color:${A!=null?col(A):'inherit'}">${A!=null?f1(A):'–'} ${A!=null&&B!=null?arrow(A-B):''}</div><div class="l">${esc(periodText('avgAuditScore'))}</div><div class="s">${A!=null&&B==null?esc(level(A)):''}</div></div>
    <div class="sb-kpi"><div class="v">${f1(rate)}% ${previousSent!=null?lineArrow(sent-previousSent):''}</div><div class="l">${esc(periodText('submitted'))} <span>${sent}/${expected}</span></div><div class="s"></div></div>
    <div class="sb-kpi"><div class="v">${E!=null?f1(E)+'%':'–'} ${E!=null&&H1!=null?exArrow(E-H1):''}</div><div class="l">${esc(periodText('effVsH1'))}</div><div class="s"></div></div>
    <div class="sb-kpi"><div class="v">${f2(MS.pct)+'%'}</div><div class="l">${esc(periodText('multiskill'))} <span>${scN(MS.ms)}/${fmtInt(Math.round(MS.hc))}</span></div><div class="s"></div></div>`;

  // ---- categories
  const summaryBUs = CUR_BU ? [CUR_BU] : BU_ORDER.slice(0,6);
  const summaryAverage = selector => CUR_BU
    ? avg(cur.map(selector).filter(value=>value!=null))
    : avg(summaryBUs.map(b=>avg(cur.filter(a=>buOf(a.line)===b).map(selector).filter(value=>value!=null)) ?? 0));
  const categoryRows = CATS.map(c => {
    const v = summaryAverage(a=>a.hit[c.key]);
    return {label:tCat(c)[0],color:CAT_COL[c.key],value:v};
  });
  const summaryMetrics = [
    ['summaryEfficiency','effHit','#1F4E78',W_EFF],
    ['summaryQuality','qHit','#B5531C',W_Q],
    ['summaryPTP','ptpHit','#5A3EA0',W_PTP]
  ];
  const metricRows = summaryMetrics.map(([label,key,color,weight]) => {
    const v = summaryAverage(a=>a[key]);
    return {label:periodText(label),color,value:v};
  });
  const processPct = summaryAverage(a=>a.procPct);
  const processContribution = processPct==null ? null : processPct*W_PROC/100;
  const metricContribution = CUR_BU && !cur.length ? null
    : summaryMetrics.reduce((total,[,key,,weight])=>total+(summaryAverage(a=>a[key] ?? 0) ?? 0)*weight/100,0);
  const categoryHeading = $('#sb-cat').closest('.sb-card').querySelector('.sb-h');
  if (categoryHeading) categoryHeading.textContent = periodText('categoryAverage');
  $('#sb-cat').innerHTML = renderSBSummaryGroup(categoryRows,processContribution,'process') + renderSBSummaryGroup(metricRows,metricContribution,'metrics','sb-cat-extra');
  if (!$('#sb-cat').dataset.summaryHelpBound) {
    $('#sb-cat').dataset.summaryHelpBound = 'true';
    $('#sb-cat').addEventListener('click',e=>{
      const button = e.target.closest('[data-sb-cat-help]');
      if (button) openSummaryCalcModal(button.dataset.sbCatHelp,button);
    });
  }

  // ---- grades by line
  const gradeCounts = {pass:0,fail:0,unassessed:0};
  const gradeLines = lines;
  const summaryByLine = new Map(st.map(row=>[row.l,row]));
  gradeLines.forEach(line => {
    const {a,n} = summaryByLine.get(line) || {};
    if (!n) gradeCounts.unassessed++;
    else if (a != null && a >= PASS_MIN) gradeCounts.pass++;
    else gradeCounts.fail++;
  });
  const gradeTotal = gradeLines.length;
  const gradeLevels = [['pass',PASS_MIN,'#1f8a5b'],['fail',0,'#c23a3a'],['unassessed',null,'#9aa3ae']];
  const gradeHeader = $('#sb-grade').closest('.sb-card').querySelector('.sb-h');
  if (gradeHeader) gradeHeader.textContent = periodText('gradesTitle', {count:gradeTotal});
  $('#sb-grade').innerHTML = `<div class="gbar" role="img" aria-label="${esc(periodText('gradesAria', {total:gradeTotal,pass:gradeCounts.pass,fail:gradeCounts.fail,unassessed:gradeCounts.unassessed}))}">${gradeTotal?gradeLevels.map(([key,,color])=>{const pct=gradeCounts[key]/gradeTotal*100;return gradeCounts[key]?`<i style="width:${pct}%;background:${color}" title="${esc(periodText('gradeCountTitle', {status:periodText(key),count:gradeCounts[key],percent:pct.toFixed(1)}))}"><span>${Math.round(pct)}%</span></i>`:''}).join(''):''}</div><div class="glg">${gradeLevels.map(([key,,color])=>`<span><i style="background:${color}"></i>${esc(periodText(key))} <b>${gradeCounts[key]}</b></span>`).join('')}</div>`;

  W.sr = { p, prev, idx, lines, st, cur, old, rawP, rawO: prev ? perAuditor(all.filter(a => OK_TYPE(a.type) && inBU(a.line) && isReportLine(a.line) && inQ(a,prev))) : [], A, E, H1, MS, summaryBUs, summaryIsAllBU:!CUR_BU };
  renderSR();
  renderTopStrengths(rawP,p);
  renderDetail(p, prev, uniq, type);
}

function openSummaryCalcModal(kind,returnFocus){
  const state = W.sr;
  if (!state) return;
  const allBU = state.summaryIsAllBU;
  const formatPct = value => value==null ? '–' : f1(value)+'%';
  const values = state.summaryBUs.map(bu=>{
    const records = state.cur.filter(a=>buOf(a.line)===bu);
    const mean = selector => {
      const selected = records.map(selector).filter(value=>value!=null&&!isNaN(value));
      return selected.length ? avg(selected) : allBU ? 0 : null;
    };
    const process = mean(a=>a.procPct);
    const efficiency = mean(a=>a.effHit ?? 0);
    const quality = mean(a=>a.qHit ?? 0);
    const ptp = mean(a=>a.ptpHit ?? 0);
    return {
      bu,
      process,
      processContribution:process==null?null:process*W_PROC/100,
      efficiency,
      quality,
      ptp,
      metricContribution:efficiency==null||quality==null||ptp==null
        ? null
        : efficiency*W_EFF/100+quality*W_Q/100+ptp*W_PTP/100
    };
  });
  const overall = selector => allBU
    ? avg(values.map(row=>selector(row) ?? 0))
    : values.length ? selector(values[0]) : null;
  const source = periodText('helpSource',{
    count:state.summaryBUs.length,
    missing:allBU?'0':'–'
  });
  const intro = `<div class="ex-pass-help"><p>${esc(source)}</p><div class="ex-pass-formula">${esc(periodText(kind==='process'?'processHelpFormula':'metricHelpFormula'))}</div></div>`;
  let title, result, table;
  if (kind==='process'){
    const processPct = overall(row=>row.process);
    const contribution = overall(row=>row.processContribution);
    title = periodText('processHelpTitle');
    result = `<div class="ex-pass-formula">${formatPct(processPct)} × 50% = ${formatPct(contribution)}</div>`;
    table = `<div class="ex-pass-list"><table class="ex-pass-table"><thead><tr><th>${esc(periodText('bu'))}</th><th class="n">${esc(periodText('processPct'))}</th><th class="n">${esc(periodText('contribution'))}</th></tr></thead><tbody>${values.map(row=>`<tr><td>${esc(row.bu)}</td><td class="n">${formatPct(row.process)}</td><td class="n"><b>${formatPct(row.processContribution)}</b></td></tr>`).join('')}</tbody></table></div>`;
  } else {
    const efficiency = overall(row=>row.efficiency);
    const quality = overall(row=>row.quality);
    const ptp = overall(row=>row.ptp);
    const contribution = overall(row=>row.metricContribution);
    title = periodText('metricHelpTitle');
    result = `<div class="ex-pass-formula">${formatPct(efficiency)} × 15% + ${formatPct(quality)} × 15% + ${formatPct(ptp)} × 20% = ${formatPct(contribution)}</div>`;
    table = `<div class="ex-pass-list"><table class="ex-pass-table"><thead><tr><th>${esc(periodText('bu'))}</th><th class="n">${esc(periodText('efficiencyHit'))}</th><th class="n">${esc(periodText('qualityHit'))}</th><th class="n">${esc(periodText('ptpHit'))}</th><th class="n">${esc(periodText('contribution'))}</th></tr></thead><tbody>${values.map(row=>`<tr><td>${esc(row.bu)}</td><td class="n">${formatPct(row.efficiency)}</td><td class="n">${formatPct(row.quality)}</td><td class="n">${formatPct(row.ptp)}</td><td class="n"><b>${formatPct(row.metricContribution)}</b></td></tr>`).join('')}</tbody></table></div>`;
  }
  const period = state.p.head || `${state.p.from} – ${state.p.to}`;
  const modal = openExecModal(title,period,`${intro}${result}${table}`,returnFocus);
  modal.dataset.summaryCalcKind = kind;
}

/* =================== Summary Result (สไลด์นำเสนอ 16:9 · 4 ภาษา) =================== */
const h1Of = (l, ar) => { const w = ar.filter(a => a.line === l && parseFloat(a.k?.h1) > 0).sort((x,y)=>String(x.ts).localeCompare(String(y.ts))).pop(); return w ? parseFloat(w.k.h1) : (LINFO[l]?.h1 || null); };
function msA(ar){ const by = {}; ar.slice().sort((x,y)=>String(x.ts).localeCompare(String(y.ts))).forEach(a => { const m = parseFloat(a.k?.ms), h = parseFloat(a.k?.hc); if (h > 0 && !isNaN(m)) by[a.line] = {ms:m, hc:h}; });
  const v = Object.values(by); if (!v.length) return null; const ms = v.reduce((s,x)=>s+x.ms,0), hc = v.reduce((s,x)=>s+x.hc,0); return {pct: ms/hc*100, ms, hc}; }
const srLang = () => LANG;
const ST = (key, params) => periodText('slide.' + key, params);
/* Use the app language for the slide, while localizing category and item labels. */
function inLang(l, fn){ const keep = LANG; LANG = l; try { return fn(); } finally { LANG = keep; } }
const catLab = c => inLang(srLang(), () => tCat(c)[0]);
const topicLab = tp => inLang(srLang(), () => tTopic(tp.no, tp.t, tp.sub, ITEMS.slice(tp.first, tp.first + tp.n).map(i => i.t)));
const stCls = v => v == null ? '' : v >= TARGET ? 'ok' : v >= MIDLINE ? 'wt' : 'ng';
const srStatusText = cls => ST(({ok:'pass', wt:'watch', ng:'fail'})[cls] || 'fail');
const srArrow = d => d == null ? '<span style="color:#9aa5b5">–</span>' : `<span class="${d>=0?'up':'down'}">${d>=0?'▲':'▼'} ${d>=0?'+':'−'}${f1(Math.abs(d))}</span>`;
function srNext(p){ if (W.mode === 'week') return I18N.t('common.weekNumber', {number:fmtInt(isoWeek(addD(p.from, 7)))}); const d = pd(p.from); d.setMonth(d.getMonth()+1); return I18N.formatDate(d, {month:'short', year:'numeric'}); }
function srTop(){
  const logo = (document.querySelector('.logo .nyg') || {}).src || '', R = W.sr, p = R.p;
  return (kind) => `<div class="s-top"><div class="s-brand">${logo?`<img src="${logo}" alt="">`:''}<div><small>${esc(kind)}</small>  <b>NiSE Assessment : ${esc(CUR_BU || ST('allBU'))}</b></div></div><div class="s-meta"><b>${esc(p.head)}</b><span>${esc(ST('meta', {n: R.lines.length, a: R.rawP.length}))}</span></div></div>`;
}
const srFoot = () => `<div class="s-foot"><span>${esc(ST('foot'))}</span><span>NiSE Assessment · Self Assessment · ${esc(CUR_BU || ST('allBU'))}</span></div>`;
const srWrap = (inner, name) => `<div class="sl-wrap" data-name="${esc(name)}"><div class="slide">${inner}</div></div>`;
/* สไลด์หลัก: ผลรายหมวด + จุดที่ต้องแก้ก่อน 1·2·3 */
function srMain(){
  const R = W.sr, p = R.p;
  const fails = {}; CATS.forEach(c => fails[c.key] = 0);
  R.rawP.forEach(a => a.scores.forEach((v,i) => { if (+v === 0) fails[ITEMS[i].cat]++; }));
  const rows = CATS.map(c => ({c, v: avg(R.cur.map(a => a.hit[c.key])), b: avg(R.old.map(a => a.hit[c.key]))}));
  const tbl = R.cur.length ? `<table class="sr-t"><thead><tr><th>${esc(ST('category'))}</th><th class="n">${esc(ST('score'))}</th><th class="n">${esc(ST('vs', {p: R.prev ? R.prev.short : '–'}))}</th><th class="n">${esc(ST('fails'))}</th><th class="c">${esc(ST('status'))}</th></tr></thead><tbody>${
    rows.map(r => `<tr><td class="cn"><i style="background:${CAT_COL[r.c.key]}"></i><b>${esc(catLab(r.c))}</b></td><td class="n" style="font-weight:700;color:${r.v!=null?col(r.v):'#9aa5b5'}">${r.v!=null?f1(r.v)+'%':'–'}</td><td class="n">${r.v!=null&&r.b!=null?srArrow(r.v-r.b):srArrow(null)}</td><td class="n">${fails[r.c.key]}</td><td class="c">${r.v!=null?`<span class="sr-st ${stCls(r.v)}">${esc(srStatusText(stCls(r.v)))}</span>`:''}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">${esc(ST('noData'))}</div>`;
  // จุดที่ต้องแก้ก่อน: หัวข้อที่ไม่ผ่านบ่อยที่สุด 5 อันดับ
  const tps = TOPICS.map(tp => { let n = 0; const ls = {}, it = {}; const notes = [];
    R.rawP.forEach(a => { let f = 0; for (let i = tp.first; i < tp.first + tp.n; i++) if (+a.scores[i] === 0) { f++; it[i] = (it[i] || 0) + 1; }
      if (f) { n += f; ls[a.line] = (ls[a.line] || 0) + f; const t = a.notes && a.notes[tp.no]; if (t) notes.push({ts:a.ts, by:a.auditor, t}); } });
    const sortedNotes = notes.sort((x,y)=>String(x.ts).localeCompare(String(y.ts)));
    return {tp, n, ls, it, notes:sortedNotes, note:sortedNotes[sortedNotes.length - 1]}; }).filter(x => x.n).sort((a,b)=>b.n-a.n).slice(0, 5);
  W.srIssues = tps;
  const NC = ['#E36C0A', '#2E7D4E', '#1A4593', '#5A3EA0', '#B5531C'];
  const fx = tps.length ? tps.map((x,i) => { const L = topicLab(x.tp), mi = +Object.entries(x.it).sort((a,b)=>b[1]-a[1])[0][0], ml = Object.entries(x.ls).sort((a,b)=>b[1]-a[1])[0][0], c = CATS.find(c => c.key === x.tp.cat);
      return `<button type="button" class="sr-fi sr-fi-trigger" data-sr-issue="${i}" aria-haspopup="dialog" aria-label="${esc(L[0])} · ${esc(ST('times', {n: x.n}))}"><span class="no" style="background:${NC[i]}">${i+1}</span><div class="bd"><div class="tt"><b>${esc(L[0])}</b><span class="ct" style="background:${CAT_COL[c.key]}">${esc(c.key)}</span></div>
        <div class="mt">${esc(L[1])} · ${esc(ST('times', {n: x.n}))} · ${esc(ST('lines', {n: Object.keys(x.ls).length}))} · ${esc(ST('most', {l: ml}))}</div>
        <div class="cr">• ${esc(L[2][mi - x.tp.first] || tCriterion(ITEMS[mi]))}</div>${x.note ? `<div class="nt">${esc(ST('note', {t: x.note.t}))}</div>` : ''}</div></button>`; }).join('')
    : `<div class="empty">${esc(R.cur.length ? ST('none') : ST('noData'))}</div>`;
  return srWrap(`<div class="sr-body"><div class="sr-box"><h4><span class="sr-card-title">${esc(ST('fixFirst'))} · ${esc(srNext(p))}</span><button type="button" class="sr-card-help" data-top5-help="issues" aria-label="${esc(ST('issuesHelpTitle'))}" title="${esc(ST('howCalculated'))}">?</button></h4><div class="sr-fx${tps.length > 3 ? ' sr-fx-compact' : ''}">${fx}</div></div></div>`, 'SummaryResult');
}
function openSrStrengthDetail(button){
  const index=Number(button.dataset.srStrength);
  const x=W.srStrengths?.[index];
  if(!Number.isInteger(index)||!x)return;
  const label=topicLab(x.tp);
  const cat=CATS.find(c=>c.key===x.tp.cat);
  const pct=f1(x.pct);
  const itemPass=[];
  Object.entries(x.itemPass||{}).forEach(([i,n])=>itemPass.push([Number(i),n]));
  const criteria=itemPass.length
    ? itemPass.sort((a,b)=>b[1]-a[1]).map(([i,n])=>{
        const itemLabel=label[2]?.[i-x.tp.first]||tCriterion(ITEMS[i]);
        return `<div class="top5-detail-row"><span>${esc(itemLabel)}</span><b>${esc(fmtInt(n))}</b></div>`;
      }).join('')
    : `<div class="empty">${esc(ST('noData'))}</div>`;
  const lines=Object.entries(x.linePass).sort((a,b)=>b[1]-a[1]).map(([line,n])=>
    `<div class="top5-detail-row"><span>${esc(line)}</span><b>${esc(ST('strengthPassCount',{n}))}</b></div>`).join('');
  const body = `<div class="top5-summary">
    <div><span>${esc(ST('strengthPassRate'))}</span><b>${pct}%</b></div>
    <div><span>${esc(ST('strengthPassedCount'))}</span><b>${fmtInt(x.pass)}</b></div>
    <div><span>${esc(ST('strengthLineCount'))}</span><b>${fmtInt(Object.keys(x.linePass).length)}</b></div>
  </div>
  <div class="top5-detail-columns">
    <section><h4>${esc(ST('topStrengthCriteria'))}</h4><div class="top5-detail-list">${criteria}</div></section>
    <section><h4>${esc(ST('topStrengthLines'))}</h4><div class="top5-detail-list">${lines}</div></section>
  </div>`;
  openExecModal(label[0], `${cat?.key||x.tp.cat} · ${pct}% ${ST('strengthPassRate')}`, body, button, 'strengthDetail');
}

function openTop5Help(kind, returnFocus){
  const isStrength = kind==='strengths';
  const title = ST(isStrength?'strengthsHelpTitle':'issuesHelpTitle');
  const sub = ST(isStrength?'strengthsHelpSub':'issuesHelpSub');
  const intro = ST(isStrength?'strengthsHelpIntro':'issuesHelpIntro');
  const formula = ST(isStrength?'strengthsFormula':'issuesFormula');
  const steps = isStrength
    ? [ST('strengthsStep1'),ST('strengthsStep2'),ST('strengthsStep3'),ST('strengthsStep4')]
    : [ST('issuesStep1'),ST('issuesStep2'),ST('issuesStep3'),ST('issuesStep4')];
  const body = `<div class="top5-help">
    <p class="top5-help-intro">${esc(intro)}</p>
    <div class="top5-help-steps">${steps.map((step,i)=>`<div class="top5-help-step"><span>${i+1}</span><p>${esc(step)}</p></div>`).join('')}</div>
    <div class="top5-help-formula"><span>${esc(ST('formula'))}</span><strong>${esc(formula)}</strong></div>
  </div>`;
  openExecModal(title,sub,body,returnFocus, isStrength?'strengthHelp':'issueHelp');
}

function srIssueDetail(button){
  const index = Number(button.dataset.srIssue), x = W.srIssues[index];
  if (!Number.isInteger(index) || !x) return;
  const L = topicLab(x.tp), c = CATS.find(c => c.key === x.tp.cat);
  const items = Object.entries(x.it).sort((a,b)=>b[1]-a[1]).map(([i,n]) => {
    const itemIndex = Number(i);
    return `<div class="top5-detail-row"><span>${esc(L[2][itemIndex - x.tp.first] || tCriterion(ITEMS[itemIndex]))}</span><b>${esc(ST('times', {n}))}</b></div>`;
  }).join('');
  const lines = Object.entries(x.ls).sort((a,b)=>b[1]-a[1]).map(([line,n]) =>
    `<div class="top5-detail-row"><span>${esc(line)}</span><b>${esc(ST('times', {n}))}</b></div>`).join('');
  const notes = x.notes.map(note => `<div class="sr-issue-note">${note.by ? `<b>${esc(note.by)}:</b> ` : ''}${esc(note.t)}</div>`).join('');
  const body = `<div class="top5-summary">
    <div><span>${esc(ST('issueFailureCount'))}</span><b>${fmtInt(x.n)}</b></div>
    <div><span>${esc(ST('issueAffectedLines'))}</span><b>${fmtInt(Object.keys(x.ls).length)}</b></div>
    <div><span>${esc(ST('issueCategory'))}</span><b>${esc(c?.key||x.tp.cat)}</b></div>
  </div>
  <div class="top5-detail-columns">
    <section><h4>${esc(ST('subCriterion'))}</h4><div class="top5-detail-list">${items}</div></section>
    <section><h4>${esc(ST('linesFound'))}</h4><div class="top5-detail-list">${lines}</div></section>
  </div>
  ${notes ? `<section class="top5-detail-notes"><h4>${esc(ST('issueNotes'))}</h4><div class="top5-detail-list">${notes}</div></section>` : ''}`;
  openExecModal(L[0], `${x.tp.no} · ${ST('issueDetailSub')}`, body, button, 'issueDetail');
}
/* สไลด์ 1: ภาพรวม (Weekly / Monthly Summary ด้านบน ย่อให้พอดี 16:9) */
function srOverview(){
  const sb = $('#sb'), w = sb.offsetWidth || 1200, h = sb.offsetHeight || 800, k = Math.min(1280 / w, 720 / h), x = (1280 - w * k) / 2;
  return `<div class="sl-wrap" data-name="Overview"><div class="slide"><div class="sr-ov" style="width:${w}px;left:${x}px;transform:scale(${k})">${sb.outerHTML.replace(/ id="[^"]*"/g, '')}</div></div></div>`;
}
/* สไลด์ 3: คะแนนรายไลน์ × หมวด */
function srMatrix(){
  const R = W.sr, top = srTop(), lines = R.st.slice(0, 10);
  const cell = v => v == null ? '–' : `<span class="cl" style="background:${v>=TARGET?'#e6f4ec':v>=MIDLINE?'#fff6e0':'#fdecec'};color:${col(v)}">${fmtInt(Math.round(v))}</span>`;
  const body = lines.map((x,i) => { const g = R.cur.filter(a => a.line === x.l); const pr = avg(g.map(a => a.proc));
    return `<tr><td>${fmtInt(i+1)}</td><td class="l"><b>${esc(x.l)}</b><small>${esc(LINFO[x.l]?.leader || '–')}</small></td>${CATS.map(c => `<td>${cell(avg(g.map(a => a.hit[c.key])))}</td>`).join('')}<td>${pr!=null?f1(pr):'–'}</td><td style="font-weight:700;color:${x.a!=null?col(x.a):'#9aa5b5'}">${x.a!=null?f1(x.a)+'%':'–'}</td><td>${x.eff!=null?f1(x.eff)+'%':'–'}<br><small style="color:#7a8698">H1 ${x.h1?f1(x.h1)+'%':'–'}</small></td><td>${x.ms?f2(x.ms.pct)+'%':'–'}<br><small style="color:#7a8698">${x.ms?f2(x.ms.ms)+'/'+fmtInt(Math.round(x.ms.hc)):''}</small></td><td>${x.a!=null?`<span class="sr-st ${x.a>=TARGET?'ok':'ng'}">${esc(srStatusText(x.a>=TARGET?'ok':'ng'))}</span>`:'–'}</td></tr>`; }).join('');
  return srWrap(`${top(ST('scoreByLineCategory'))}<div class="sr-full"><table class="sr-mx"><thead><tr><th>#</th><th>${esc(ST('lineLeader'))}</th>${CATS.map(c => `<th>${esc(c.key)}</th>`).join('')}<th>Process<br>/${PROC_MAX}</th><th>NiSE</th><th>Eff</th><th>MS</th><th>${esc(ST('result'))}</th></tr></thead><tbody>${body}</tbody></table></div>${srFoot()}`, 'ByLine');
}
/* สไลด์ 4: Top 10 เกณฑ์ย่อยที่ไม่ผ่าน */
function srPareto(){
  const R = W.sr, top = srTop(); const c = ITEMS.map(it => ({it, n:0, ls:new Set()}));
  R.rawP.forEach(a => a.scores.forEach((v,i) => { if (+v === 0) { c[i].n++; c[i].ls.add(a.line); } }));
  const t = c.filter(x => x.n).sort((a,b)=>b.n-a.n).slice(0, 10), mx = t.length ? t[0].n : 1;
  const body = t.map((x,i) => { const tp = TOPIC[x.it.topic] || TOPICS.find(tp => x.it.i >= tp.first && x.it.i < tp.first + tp.n), L = topicLab(tp);
    return `<tr><td>${i+1}</td><td class="l" style="white-space:normal;max-width:560px"><b>${tp.no}. ${esc(L[0])}</b><small>${esc(L[2][x.it.i - tp.first] || tCriterion(x.it))}</small></td><td><span class="ct" style="background:${CAT_COL[x.it.cat]};color:#fff;border-radius:5px;padding:1px 7px;font-size:11px;font-weight:700">${esc(x.it.cat)}</span></td><td style="text-align:left;width:260px"><span style="display:inline-block;height:16px;border-radius:4px;background:${i<3?'#1A4593':'#9fb4d9'};width:${Math.max(4, x.n/mx*200)}px;vertical-align:middle"></span> <b>${x.n}</b></td><td>${x.ls.size}</td></tr>`; }).join('');
  return srWrap(`${top(ST('topFailed'))}<div class="sr-full">${t.length ? `<table class="sr-mx sm"><thead><tr><th>#</th><th>${esc(ST('subCriterion'))}</th><th>${esc(ST('category'))}</th><th>${esc(ST('fails'))}</th><th>${esc(ST('linesFound'))}</th></tr></thead><tbody>${body}</tbody></table>` : `<div class="empty">${esc(ST('none'))}</div>`}</div>${srFoot()}`, 'Top10');
}
/* =================== Executive Summary (Admin · ทุก BU) =================== */
const EX = { mode: 'week', selectedDate: '', draftDate: '', list: [], rankPage: 0, rankRows: [], rankPrev: '', passRows: [], auditRows: [], buAuditRows: [], selectedBUAudit: '', selectedAuditorAuditId: '', assessmentRows: [], efficiencyRows: [], efficiencySummary: null, s1: '', s4Template: '', html: '' };
const EX_RANK_PAGE_SIZE = 10;
const XT = (key, params) => I18N.t(`executive.${key}`, params);
function applyExecutiveLanguage(){
  const exportButton = $('#ex-export-btn'), exportMenu = $('#ex-export-menu'), period = $('#ex-period');
  const setText = (selector, value) => {
    const element = $(selector);
    if (element) element.textContent = value;
  };
  const setLabel = (selector, value) => {
    const element = $(selector);
    if (element) element.setAttribute('aria-label', value);
  };
  setLabel('#ex-week-trigger', XT('ui.chooseWeek'));
  setLabel('#ex-week-menu', XT('ui.chooseWeek'));
  setLabel('#ex-week-prev', XT('ui.previousWeek'));
  setLabel('#ex-week-next', XT('ui.nextWeek'));
  setLabel('#ex-week-days', XT('ui.chooseDate'));
  setLabel('#ex-week-menu [data-week-menu-step="-1"]', XT('ui.previousWeek'));
  setLabel('#ex-week-menu [data-week-menu-step="1"]', XT('ui.nextWeek'));
  setText('#ex-week-today span', XT('ui.today'));
  setText('#ex-week-apply span:not([aria-hidden])', XT('ui.applyWeek'));
  if (exportButton) {
    exportButton.setAttribute('aria-label', XT('ui.export'));
    exportButton.title = XT('ui.export');
  }
  if (exportMenu) {
    exportMenu.setAttribute('aria-label', XT('ui.export'));
    exportMenu.querySelector('[data-export="png"]').textContent = XT('ui.downloadPng');
    exportMenu.querySelector('[data-export="pdf"]').textContent = XT('ui.pdfSlides');
  }
  if (period) period.setAttribute('aria-label', XT('ui.reportPeriod'));
}
function exFill(){
  if (EX.mode === 'week' && !EX.selectedDate) EX.selectedDate = reportToday();
  EX.list = periods(EX.mode, EX.mode === 'week' ? EX.selectedDate : reportToday());
  $('#ex-period').innerHTML = EX.list.slice(0, EX.mode==='week'?26:12).map((p,i)=>`<option value="${i}">${p.label}</option>`).join('');
  $('#ex-period').value = '0';
  $('#ex-period').hidden = EX.mode === 'week';
  $('#ex-week-picker').hidden = EX.mode !== 'week';
  if (EX.mode !== 'week') closeWeekMenu('ex');
  else renderWeekPicker('ex', EX);
}
const exArrow = d => d == null || isNaN(d) ? '<span style="color:#9aa5b5">–</span>' : `<span class="${d>=0?'ex-up':'ex-dn'}">${d>=0?'▲ +':'▼ −'}${f1(Math.abs(d))}</span>`;
function renderExecRank(){
  const rows = EX.rankRows, pageCount = Math.max(1, Math.ceil(rows.length / EX_RANK_PAGE_SIZE));
  EX.rankPage = Math.max(0, Math.min(EX.rankPage, pageCount - 1));
  const start = EX.rankPage * EX_RANK_PAGE_SIZE;
  const pageRows = rows.slice(start, start + EX_RANK_PAGE_SIZE);
  const placeholderRows = count => `<tr class="ex4-rank-placeholder" aria-hidden="true">${'<td></td>'.repeat(10)}</tr>`.repeat(count);
  const body = pageRows.length ? pageRows.map((x,i) => {
    const rank = start + i;
    const rowClass = rank < 3 ? `ex4-top-rank ex4-rank-${rank+1}` : rank >= rows.length-3 && rows.length > 5 ? 'ex4-bottom-rank' : '';
    const rankCell = rank < 3
      ? `<span class="ex4-rank-marker ex4-rank-marker-${rank+1}"><svg viewBox="0 0 24 28" aria-hidden="true" focusable="false"><path class="ribbon" d="m6 13-1 13 7-4 7 4-1-13"/><circle cx="12" cy="9" r="7.5"/><path class="star" d="m12 4.5 1.4 2.9 3.2.5-2.3 2.2.6 3.2-2.9-1.5-2.9 1.5.6-3.2-2.3-2.2 3.2-.5z"/></svg><b>${rank+1}</b></span>`
      : `<span class="ex4-rank-number">${rank+1}</span>`;
    return `<tr${rowClass?` class="${rowClass}"`:''}><td class="ex4-rank-cell">${rankCell}</td><td><span class="ct ex4-rank-badge" style="--bu-color:${BU_COL[x.bu]||'#5B6B82'}">${esc(x.bu)}</span></td><td class="l">${esc(lineLab(x.l))}</td><td>${esc(LINFO[x.l]?.leader || '–')}</td><td class="ex4-rank-score" style="--score-color:${col(x.a)}">${f1(x.a)}%</td><td>${x.b!=null?exArrow(x.a-x.b):'–'}</td><td>${x.eff!=null?f1(x.eff)+'%':'–'}</td><td>${x.h1!=null?f1(x.h1)+'%':'–'}</td><td>${x.ms?f2(x.ms.pct)+'%':'–'}</td><td><span class="sr-st ${x.a>=TARGET?'ok':'ng'}">${esc(XT(x.a>=TARGET?'ok':'ng'))}</span></td></tr>`;
  }).join('') + placeholderRows(EX_RANK_PAGE_SIZE - pageRows.length)
    : `<tr class="ex4-rank-empty"><td colspan="10">${esc(XT('none'))}</td></tr>` + placeholderRows(EX_RANK_PAGE_SIZE - 1);
  const range = rows.length ? XT('ui.range', {
    from:fmtInt(start+1),
    to:fmtInt(Math.min(start+EX_RANK_PAGE_SIZE,rows.length)),
    total:fmtInt(rows.length)
  }) : '';
  const pager = pageCount > 1 ? `<div class="heat-page-controls">
    <button type="button" class="btn sm" data-ex-rank-page="-1"${EX.rankPage===0?' disabled':''}>${esc(XT('ui.previous'))}</button>
    <span class="heat-page-number">${esc(XT('ui.page',{current:fmtInt(EX.rankPage+1),total:fmtInt(pageCount)}))}</span>
    <button type="button" class="btn sm" data-ex-rank-page="1"${EX.rankPage===pageCount-1?' disabled':''}>${esc(XT('ui.next'))}</button>
  </div>` : '';
  const content = `<div class="ex4-rank-heading"><span aria-hidden="true"></span><h2 id="ex4-rank-title">${esc(XT('t4'))}</h2></div><div class="ex4-rank-table-scroll"><table class="sr-mx sm ex4-rank-table" aria-labelledby="ex4-rank-title"><thead><tr><th>#</th><th>${esc(XT('bu'))}</th><th>${esc(XT('line'))}</th><th>${esc(XT('leader'))}</th><th>NiSE</th><th>${esc(XT('vs',{p:EX.rankPrev||'–'}))}</th><th>Eff</th><th>H1</th><th>MS</th><th>${esc(XT('res'))}</th></tr></thead><tbody>${body}</tbody></table></div><nav class="heat-pagination" aria-label="${esc(XT('ui.rankPagination'))}"><span>${esc(range)}</span>${pager}</nav>`;
  const container = $('#ex4-rank-container');
  if (container) container.innerHTML = content;
  EX.s4 = EX.s4Template.replace('<div class="sr-full" id="ex4-rank-container"></div>', `<div class="sr-full" id="ex4-rank-container">${content}</div>`);
  EX.html = EX.s1 + EX.s4;
}
async function renderExec(){
  EX.rankPage = 0;
  EX.passRows = [];
  EX.auditRows = [];
  EX.buAuditRows = [];
  EX.assessmentRows = [];
  EX.efficiencyRows = [];
  EX.efficiencySummary = null;
  if (!EX.list.length) exFill();
  const idx = +$('#ex-period').value || 0, p = EX.list[idx], prev = EX.list[idx+1];
  const fullTrendFrom = EX.list.slice(idx, idx + (EX.mode==='week'?8:6)).reverse()[0]?.from;
  const queryFrom = SHOW_ALL_AUDIT_LINES ? fullTrendFrom : prev ? prev.from : p.from;
  const box = $('#ex-body'); box.innerHTML = i18nEmpty('common.loading');
  const summaryOptions = {summary: true};
  let all, kp; try { [all, kp] = await Promise.all([audits(queryFrom, p.to, summaryOptions), kpis(queryFrom, p.to, summaryOptions)]); } catch(e) { box.innerHTML = loadErrorEmpty(e); return; }
  const okA = a => OK_TYPE(a.type) && isReportLine(a.line) && buOf(a.line) && (CUR_BU ? buOf(a.line) === CUR_BU : !isVer(buOf(a.line)));
  const T = lineDays(all.filter(okA)), cur = T.filter(a=>inQ(a,p)), old = prev ? T.filter(a=>inQ(a,prev)) : [];
  const rawP = perAuditor(all.filter(a => okA(a) && inQ(a,p)));
  const trendAuditedLines = new Set(T.map(a=>a.line));
  const trendAuditedBUs = new Set([...trendAuditedLines].map(buOf));
  const currentAuditedLines = new Set(cur.map(a=>a.line));
  const bus = SHOW_ALL_AUDIT_LINES
    ? buList().filter(b => trendAuditedBUs.has(b))
    : activeBUList(buList().filter(b => CUR_BU ? b === CUR_BU : !isVer(b)));
  const activeKpiLines = LINES.filter(l => isKPILine(l) && buOf(l) && (CUR_BU ? buOf(l) === CUR_BU : !isVer(buOf(l))));
  const lines = SHOW_ALL_AUDIT_LINES
    ? [...new Set([...configuredReportLines(), ...currentAuditedLines])]
    : activeKpiLines;
  const effL = l => efficiencyForLine(l,rawP,kp,p);
  const latestCur = latestBy(cur, x=>x.line);
  const LS = lines.map(l => { const a = avg(cur.filter(x=>x.line===l).map(x=>x.pct)), b = avg(old.filter(x=>x.line===l).map(x=>x.pct));
    return { l, bu: buOf(l), a, b, latest: latestCur.get(l)?.pct ?? null, latestDate: latestCur.get(l)?.date || '', n: cur.filter(x=>x.line===l).length, eff: effL(l), h1: h1Of(l, rawP), ms: msA(rawP.filter(x=>x.line===l)) || msOf(kp.filter(r=>r.line===l && inQ(r,p))) }; });
  const passLines = LS.filter(x=>x.latest!=null && x.latest>=TARGET);
  EX.passRows = passLines.map(x=>({bu:x.bu,line:x.l,score:x.latest,date:x.latestDate})).sort((a,b)=>buRank(a.bu)-buRank(b.bu)||lineNumber(a.line)-lineNumber(b.line)||a.line.localeCompare(b.line,undefined,{numeric:true}));
  const BS = bus.map(b => { const ls = LS.filter(x => x.bu === b), c = cur.filter(x => buOf(x.line) === b), o = old.filter(x => buOf(x.line) === b);
    return { b, ls, a: avg(c.map(x=>x.pct)), o: avg(o.map(x=>x.pct)), pass: ls.filter(x=>x.latest!=null && x.latest>=TARGET).length, had: ls.filter(x=>x.a!=null).length, n: c.length,
      eff: avg(ls.map(x=>x.eff).filter(v=>v!=null)), h1: avg(ls.map(x=>x.h1).filter(v=>v>0)), ms: msA(rawP.filter(x=>buOf(x.line)===b)),
      cat: Object.fromEntries(CATS.map(k => [k.key, avg(c.map(x=>x.hit[k.key]))])), ext: EXT_BU.includes(b) }; });
  EX.buAuditRows = BS.map(x=>({
    bu:x.b,
    score:x.a,
    assessments:cur.filter(row=>buOf(row.line)===x.b).map(row=>({
      line:row.line,
      date:row.date,
      score:row.pct,
      auditors:row.n,
      auditorScores:row.members.map(member=>({
        id:member.id,
        auditor:member.auditorName,
        score:member.pct,
        details:member
      }))
    }))
  }));
  EX.auditRows = BS.map(x=>({bu:x.b,score:x.a,previous:x.o})).sort((a,b)=>buRank(a.bu)-buRank(b.bu));
  EX.assessmentRows = bus.map(b=>{
    const rows = rawP.filter(x=>buOf(x.line)===b);
    return {bu:b,count:rows.length,lines:new Set(rows.map(x=>x.line)).size};
  }).sort((a,b)=>buRank(a.bu)-buRank(b.bu));
  EX.efficiencyRows = BS.map(x=>({bu:x.b,eff:x.eff,h1:x.h1,diff:x.eff!=null&&x.h1!=null?x.eff-x.h1:null})).sort((a,b)=>buRank(a.bu)-buRank(b.bu));
  const A = auditScoreByBUs(cur,bus), AO = auditScoreByBUs(old,bus), had = LS.filter(x=>x.a!=null), MS = msA(rawP);
  const efficiencySummary = efficiencyByBUs(lines,bus,rawP,kp,p);
  const E = efficiencySummary.eff, H1 = efficiencySummary.h1;
  EX.efficiencySummary = {eff:E,h1:H1,diff:E!=null&&H1!=null?E-H1:null};
  const top = (k) => `<div class="s-top"><div class="s-brand">${(document.querySelector('.logo .nyg')||{}).src?`<img src="${document.querySelector('.logo .nyg').src}" alt="">`:''}<div><small>${esc(XT(k))}</small><b>NiSE Assessment · ${esc(CUR_BU || XT('allBU'))}</b></div></div><div class="s-meta"><b>${esc(p.head)}</b><span>${fmtInt(had.length)}/${fmtInt(lines.length)} ${esc(XT('lines'))} · ${fmtInt(rawP.length)} ${esc(XT('asm'))}</span></div></div>`;
  const wrap = (h, n) => `<div class="sl-wrap" data-name="${n}"><div class="slide">${h}</div></div>`;
  const pc = v => v == null ? '–' : f1(v) + '%';
  const pcm = v => v == null ? '–' : f2(v) + '%';
  
  const s1 = wrap(`${top('t1')}
    <div class="ex-kp">
      <div class="ex-kpi ex-kpi-nise" data-ex-audit-card tabindex="0" role="button" aria-label="${esc(XT('nise'))}"><button type="button" class="ex-kpi-help" data-ex-audit-help aria-label="${esc(XT('modal.auditHelpTitle'))}" title="${esc(XT('ui.howCalculated'))}">?</button><span>${esc(XT('nise'))}</span><b style="color:${A!=null?col(A):'inherit'}">${pc(A)} ${A!=null&&AO!=null?exArrow(A-AO):''}</b></div>
      <div class="ex-kpi ex-kpi-pass" data-ex-pass-card tabindex="0" role="button" aria-label="${esc(XT('pass'))}"><button type="button" class="ex-kpi-help" data-ex-pass-help aria-label="${esc(XT('modal.passHelpTitle'))}" title="${esc(XT('ui.howCalculated'))}">?</button><span>${esc(XT('pass'))}</span><b>${fmtInt(passLines.length)}<small style="display:inline;font-size:18px"> / ${fmtInt(lines.length)}</small><small class="ex-kpi-unit">${esc(XT('lines'))}</small></b></div>
      <div class="ex-kpi ex-kpi-assess" data-ex-assess-card tabindex="0" role="button" aria-label="${esc(XT('asm'))}"><button type="button" class="ex-kpi-help" data-ex-assess-help aria-label="${esc(XT('modal.assessmentHelpTitle'))}" title="${esc(XT('ui.howCalculated'))}">?</button><span>${esc(XT('asm'))}</span><b>${fmtInt(rawP.length)}<small class="ex-kpi-unit">${esc(XT('times'))}</small></b></div>
      <div class="ex-kpi ex-kpi-eff" data-ex-eff-card tabindex="0" role="button" aria-label="${esc(XT('eff'))}"><button type="button" class="ex-kpi-help" data-ex-eff-help aria-label="${esc(XT('modal.efficiencyHelpTitle'))}" title="${esc(XT('ui.howCalculated'))}">?</button><span>${esc(XT('eff'))}</span><b>${pc(E)} ${E!=null&&H1!=null?exArrow(E-H1):''}</b></div>
    </div>
    <div class="ex-bu" style="--n:${bus.length}">${BS.map(x => `<div class="ex-bc${x.a==null?' na':''}" style="--c:${BU_COL[x.b] || '#5B6B82'}" data-ex-bu-card="${esc(x.b)}" tabindex="0" role="button" aria-haspopup="dialog" aria-label="${esc(XT('modal.buAuditOpen',{bu:x.b,score:pc(x.a)}))}"><h4>${esc(x.b)}</h4>
      <div class="score-label">${esc(XT('auditScore'))}</div><div class="v" style="color:${x.a!=null?col(x.a):'#9aa5b5'}">${pc(x.a)}</div><div class="d">${x.a!=null&&x.o!=null ? exArrow(x.a-x.o) : '&nbsp;'}</div>
      <ul><li>${esc(XT('passS'))}<b>${fmtInt(x.pass)}/${fmtInt(x.ls.length)}</b></li><li title="${esc(XT('coverageTip'))}">${esc(XT('coverage'))}<b>${fmtInt(x.had)}/${fmtInt(x.ls.length)}</b></li><li>${esc(XT('modal.efficiency'))}<b>${pc(x.eff)}</b></li><li>H1<b>${pc(x.h1)}</b></li></ul></div>`).join('')}</div>`, 'Exec1');
  
  EX.rankRows = LS.filter(x=>x.a!=null).sort((a,b)=>b.a-a.a);
  EX.rankPrev = prev ? prev.short : '';
  EX.s1 = s1;
  EX.s4Template = wrap(`${top('t4')}<div class="sr-full" id="ex4-rank-container"></div>`, 'Exec4');
  box.innerHTML = EX.s1 + EX.s4Template;
  renderExecRank();
  lrScale();
}
function bindExec(){
  applyExecutiveLanguage();
  bindWeekPicker('ex', EX, ()=>{ exFill(); renderExec(); });
  exFill();
  $('#ex-mode').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; EX.mode = b.dataset.v; $('#ex-mode').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); exFill(); renderExec(); });
  $('#ex-period').addEventListener('change', renderExec);
  $('#ex-body').addEventListener('click', e => {
    const buCard = e.target.closest('[data-ex-bu-card]');
    if (buCard) { openExecBuAuditModal(buCard); return; }
    const effHelp = e.target.closest('[data-ex-eff-help]');
    if (effHelp) { openExecEfficiencyHelp(effHelp); return; }
    const effCard = e.target.closest('[data-ex-eff-card]');
    if (effCard) { openExecEfficiencyModal(effCard); return; }
    const assessHelp = e.target.closest('[data-ex-assess-help]');
    if (assessHelp) { openExecAssessmentHelp(assessHelp); return; }
    const assessCard = e.target.closest('[data-ex-assess-card]');
    if (assessCard) { openExecAssessmentModal(assessCard); return; }
    const auditHelp = e.target.closest('[data-ex-audit-help]');
    if (auditHelp) { openExecAuditHelp(auditHelp); return; }
    const auditCard = e.target.closest('[data-ex-audit-card]');
    if (auditCard) { openExecAuditModal(auditCard); return; }
    const help = e.target.closest('[data-ex-pass-help]');
    if (help) { openExecPassHelp(help); return; }
    const passCard = e.target.closest('[data-ex-pass-card]');
    if (passCard) { openExecPassModal(passCard); return; }
    const button = e.target.closest('[data-ex-rank-page]');
    if (!button || button.disabled) return;
    EX.rankPage += Number(button.dataset.exRankPage);
    renderExecRank();
    lrScale();
  });
  $('#ex-body').addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const buCard = e.target.closest('[data-ex-bu-card]');
    if (buCard) {
      e.preventDefault();
      openExecBuAuditModal(buCard);
      return;
    }
    const effCard = e.target.closest('[data-ex-eff-card]');
    if (effCard && !e.target.closest('[data-ex-eff-help]')) {
      e.preventDefault();
      openExecEfficiencyModal(effCard);
      return;
    }
    const assessCard = e.target.closest('[data-ex-assess-card]');
    if (assessCard && !e.target.closest('[data-ex-assess-help]')) {
      e.preventDefault();
      openExecAssessmentModal(assessCard);
      return;
    }
    const auditCard = e.target.closest('[data-ex-audit-card]');
    if (auditCard && !e.target.closest('[data-ex-audit-help]')) {
      e.preventDefault();
      openExecAuditModal(auditCard);
      return;
    }
    const passCard = e.target.closest('[data-ex-pass-card]');
    if (!passCard || e.target.closest('[data-ex-pass-help]')) return;
    e.preventDefault();
    openExecPassModal(passCard);
  });
  bindExportMenu($('#ex-export-btn'), $('#ex-export-menu'), async option => {
    if (option.dataset.export === 'pdf') { if (EX.html) srPrint(EX.html, true); return; }
    if (option.dataset.export !== 'png') return;
    const slides = [...document.querySelectorAll('#ex-body .slide')];
    if (!slides.length || !EX.html) return;
    option.disabled = true;
    try {
      await ensureReportPhotosLoaded($('#ex-body'));
      for (let i = 0; i < slides.length; i++) {
        const url = await slidePng(slides[i]), a = document.createElement('a');
        a.href = url;
        a.download = `NiSE_Executive_${(EX.list[+$('#ex-period').value||0]||{}).short||''}_${i+1}.png`.replace(/\s+/g,'');
        document.body.appendChild(a); a.click(); a.remove();
        await new Promise(r => setTimeout(r, 400));
      }

    } catch(e) { toast(String(e), { assertive: true }); }
    finally { option.disabled = false; }
  });
}

function openExecModal(title, sub, body, returnFocus, kind, onEscape){
  document.querySelectorAll('.scrim.ex-modal-scrim').forEach(x=>x._close ? x._close(false) : x.remove());
  const el = document.createElement('div');
  el.className = 'scrim ex-modal-scrim';
  if (kind) el.dataset.execModalKind = kind;
  el._returnFocus = returnFocus;
  const modalClass = kind==='buAudit' ? ' ex-bu-audit-modal' : kind==='buAuditorDetail' ? ' ex-bu-auditor-modal' : '';
  el.innerHTML = `<div class="modal ex-pass-modal${modalClass}" role="dialog" aria-modal="true" aria-labelledby="ex-modal-title">
    <div class="manage-modal-head"><div><h3 id="ex-modal-title">${esc(title)}</h3><div class="sub" style="margin:0">${esc(sub)}</div></div><button type="button" class="btn sm" data-a="close" aria-label="${esc(I18N.t('reports.common.close'))}">×</button></div>
    ${body}
  </div>`;
  document.body.appendChild(el);
  const close = (restoreFocus = true) => { el.remove(); document.removeEventListener('keydown', onKey); if (restoreFocus && returnFocus?.isConnected) returnFocus.focus(); };
  el._close = close;
  const onKey = e => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    if (onEscape) onEscape(close);
    else close();
  };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-a="close"]')) close(); });
  document.addEventListener('keydown', onKey);
  el.querySelector('[data-a="close"]').focus();
  return el;
}

function openExecPassModal(returnFocus){
  const rows = EX.passRows.map(x=>`<tr><td>${esc(x.bu)}</td><td>${esc(lineLab(x.line))}</td><td>${esc(x.date?dTH(x.date):'–')}</td><td class="n"><b>${f1(x.score)}%</b></td></tr>`).join('');
  const body = EX.passRows.length
    ? `<div class="ex-pass-list"><table class="ex-pass-table"><thead><tr><th>${esc(XT('bu'))}</th><th>${esc(XT('line'))}</th><th>${esc(XT('modal.latestAudit'))}</th><th class="n">${esc(XT('modal.score'))}</th></tr></thead><tbody>${rows}</tbody></table></div>`
    : `<div class="empty">${esc(XT('modal.noPassing'))}</div>`;
  openExecModal(XT('modal.passingTitle'), XT('modal.passingSummary',{count:fmtInt(EX.passRows.length)}), body, returnFocus, 'passing');
}

function openExecAuditModal(returnFocus){
  const total = EX.auditRows.reduce((sum,x)=>sum+(x.score??0),0);
  const overall = EX.auditRows.length ? total/EX.auditRows.length : null;
  const noData = EX.auditRows.filter(x=>x.score==null).length;
  const rows = EX.auditRows.map(x=>{
    const current = x.score==null ? XT('modal.noData') : f1(x.score)+'%';
    const previous = x.previous==null ? '–' : f1(x.previous)+'%';
    return `<tr><td>${esc(x.bu)}</td><td>${esc(current)}</td><td>${esc(previous)}</td><td>${esc(XT(x.score==null?'modal.zeroInCalculation':'modal.hasAuditData'))}</td></tr>`;
  }).join('');
  const body = EX.auditRows.length
    ? `<div class="ex-pass-summary"><div><span>${esc(XT('modal.overallAudit'))}</span><b>${overall==null?'–':f1(overall)+'%'}</b></div><div><span>${esc(XT('modal.totalBUs'))}</span><b>${fmtInt(EX.auditRows.length)}</b></div><div><span>${esc(XT('modal.noData'))}</span><b>${fmtInt(noData)}</b></div></div><div class="ex-pass-list"><table class="ex-pass-table"><thead><tr><th>${esc(XT('bu'))}</th><th>${esc(XT('auditScore'))}</th><th>${esc(XT('modal.previous'))}</th><th>${esc(XT('modal.dataStatus'))}</th></tr></thead><tbody>${rows}</tbody></table></div>`
    : `<div class="empty">${esc(XT('modal.noBUData'))}</div>`;
  openExecModal(XT('modal.auditTitle'), XT('modal.auditSub'), body, returnFocus, 'audit');
}

function openExecBuAuditModal(returnFocus){
  const bu = EX.buAuditRows.find(row=>row.bu===returnFocus?.dataset.exBuCard)
    || EX.buAuditRows.find(row=>row.bu===EX.selectedBUAudit);
  if (!bu) return;
  EX.selectedBUAudit = bu.bu;
  const rows = bu.assessments.map(row=>{
    const auditorScores = row.auditorScores.map(item=>{
      const name = String(item.auditor||'').trim();
      const score = item.score==null?'–':f1(item.score)+'%';
      const nameCell = name
        ? `<button type="button" class="ex-bu-auditor-name" data-ex-bu-auditor="${esc(item.id)}" title="${esc(name)}" aria-haspopup="dialog" aria-label="${esc(XT('modal.buAuditorOpen',{auditor:name,score}))}">${esc(name)}</button>`
        : '<span>–</span>';
      return `<div class="ex-bu-auditor-score">${nameCell}<b>${score}</b></div>`;
    }).join('');
    return `<tr><td>${esc(dTH(row.date))}</td><td>${esc(lineLab(row.line))}</td><td class="n">${fmtInt(row.auditors)}</td><td><div class="ex-bu-auditor-scores">${auditorScores||'–'}</div></td><td class="n"><b>${row.score==null?esc(XT('modal.noLineDayScore')):f1(row.score)+'%'}</b></td></tr>`;
  }).join('');
  const values = bu.assessments.map(row=>row.score??0);
  const sum = values.reduce((total,value)=>total+value,0);
  const score = bu.assessments.length ? sum/bu.assessments.length : null;
  const period = EX.list[+$('#ex-period').value||0]?.head || '';
  const summary = bu.assessments.length
    ? `<div class="ex-pass-summary"><div><span>${esc(XT('auditScore'))}</span><b>${score==null?'–':f1(score)+'%'}</b></div><div><span>${esc(XT('modal.lineDays'))}</span><b>${fmtInt(bu.assessments.length)}</b></div><div><span>${esc(XT('modal.scoreSum'))}</span><b>${f2Compact(sum)}%</b></div></div>`
    : '';
  const detail = bu.assessments.length
    ? `<div class="ex-pass-list ex-bu-audit-list"><table class="ex-pass-table ex-bu-audit-table"><colgroup><col style="width:20%"><col style="width:14%"><col style="width:12%"><col style="width:34%"><col style="width:20%"></colgroup><thead><tr><th>${esc(XT('modal.auditDate'))}</th><th>${esc(XT('line'))}</th><th class="n">${esc(XT('modal.auditors'))}</th><th>${esc(XT('modal.scorePerAuditor'))}</th><th class="n">${esc(XT('modal.lineDayScore'))}</th></tr></thead><tbody>${rows}</tbody></table></div>`
    : `<div class="empty">${esc(XT('modal.noBUAudits'))}</div>`;
  const body = `<ol class="ex-bu-score-formula"><li>${esc(XT('modal.buAuditStep1'))}</li><li>${esc(XT('modal.buAuditStep2'))}</li><li>${esc(XT('modal.buAuditStep3'))}</li></ol>${summary}${detail}`;
  const currentCard = returnFocus?.isConnected ? returnFocus : [...document.querySelectorAll('[data-ex-bu-card]')].find(card=>card.dataset.exBuCard===bu.bu);
  const modal = openExecModal(XT('modal.buAuditTitle'), `${XT('modal.buAuditSub',{bu:bu.bu})}${period?' · '+period:''}`, body, currentCard, 'buAudit');
  modal.addEventListener('click',event=>{
    const auditor = event.target.closest('[data-ex-bu-auditor]');
    if (auditor) openExecBuAuditorModal(auditor);
  });
  return modal;
}

function returnToExecBuAuditModal(buCard,auditId){
  const parent = openExecBuAuditModal(buCard);
  const button = [...(parent?.querySelectorAll('[data-ex-bu-auditor]')||[])].find(item=>item.dataset.exBuAuditor===auditId);
  if (button) button.focus();
}

function openExecBuAuditorModal(returnFocus){
  const auditId = returnFocus?.dataset.exBuAuditor || EX.selectedAuditorAuditId;
  const selected = EX.buAuditRows.map(bu=>({
    bu,
    assessment:bu.assessments.find(row=>row.auditorScores.some(auditor=>auditor.id===auditId))
  })).find(row=>row.assessment);
  const auditor = selected?.assessment.auditorScores.find(item=>item.id===auditId);
  if (!selected || !auditor) return;
  const name = String(auditor.auditor||'').trim();
  if (!name) return;
  EX.selectedBUAudit = selected.bu.bu;
  EX.selectedAuditorAuditId = auditId;
  const audit = auditor.details;
  const categoryRows = CATS.map(category=>({
    label:tCat(category)[0],
    color:CAT_COL[category.key],
    value:audit.hit[category.key]
  }));
  const metrics = [
    ['summaryEfficiency','effHit','#1F4E78',W_EFF],
    ['summaryQuality','qHit','#B5531C',W_Q],
    ['summaryPTP','ptpHit','#5A3EA0',W_PTP]
  ];
  const metricRows = metrics.map(([label,key,color])=>({
    label:periodText(label),
    color,
    value:audit[key]
  }));
  const processContribution = audit.procPct==null ? null : audit.procPct*W_PROC/100;
  const metricContribution = metrics.reduce((total,[,key,,weight])=>total+(audit[key]??0)*weight/100,0);
  const score = auditor.score==null ? '–' : f1(auditor.score)+'%';
  const body = `<section class="sb-line-auditor-chart ex-bu-auditor-chart" aria-label="${esc(name)}">${renderSBSummaryGroup(categoryRows,processContribution,'process','',false)}${renderSBSummaryGroup(metricRows,metricContribution,'metrics','sb-cat-extra',false)}</section><div class="ex-bu-auditor-actions"><button type="button" class="btn sm" data-ex-bu-auditor-back>${esc(XT('modal.backToBUAudit'))}</button></div>`;
  const buCard = [...document.querySelectorAll('[data-ex-bu-card]')].find(card=>card.dataset.exBuCard===selected.bu.bu);
  const modal = openExecModal(name, XT('modal.buAuditorSub',{
    line:lineLab(selected.assessment.line),
    date:dTH(selected.assessment.date),
    score
  }), body, buCard, 'buAuditorDetail',close=>{
    close(false);
    returnToExecBuAuditModal(buCard,auditId);
  });
  modal.addEventListener('click',event=>{
    if (!event.target.closest('[data-ex-bu-auditor-back]')) return;
    modal._close(false);
    returnToExecBuAuditModal(buCard,auditId);
  });
}

function openExecAuditHelp(returnFocus){
  const body = `<div class="ex-pass-help">
    <p>${esc(XT('modal.auditHelpIntro'))}</p>
    <ol><li>${esc(XT('modal.auditStep1'))}</li><li>${esc(XT('modal.auditStep2'))}</li><li>${esc(XT('modal.auditStep3'))}</li></ol>
    <div class="ex-pass-formula">${esc(XT('modal.auditFormula'))}</div>
  </div>`;
  openExecModal(XT('modal.auditHelpTitle'), XT('modal.auditHelpSub'), body, returnFocus, 'auditHelp');
}

function openExecAssessmentModal(returnFocus){
  const period = EX.list[+$('#ex-period').value||0]?.head || '';
  const total = EX.assessmentRows.reduce((sum,x)=>sum+x.count,0);
  const rows = EX.assessmentRows.map(x=>`<tr><td>${esc(x.bu)}</td><td class="n"><b>${x.count}</b></td><td class="n">${x.lines}</td></tr>`).join('');
  const body = EX.assessmentRows.length
    ? `<div class="ex-pass-summary"><div><span>${esc(XT('modal.totalAssessments'))}</span><b>${fmtInt(total)}</b></div><div><span>${esc(XT('modal.buWithData'))}</span><b>${fmtInt(EX.assessmentRows.filter(x=>x.count>0).length)}</b></div><div><span>${esc(XT('modal.buWithoutData'))}</span><b>${fmtInt(EX.assessmentRows.filter(x=>x.count===0).length)}</b></div></div><div class="ex-pass-list"><table class="ex-pass-table"><thead><tr><th>${esc(XT('bu'))}</th><th class="n">${esc(XT('modal.assessments'))}</th><th class="n">${esc(XT('modal.lines'))}</th></tr></thead><tbody>${rows}</tbody></table></div>`
    : `<div class="empty">${esc(XT('modal.noBUData'))}</div>`;
  openExecModal(XT('modal.assessmentsTitle'), `${period ? period+' · ' : ''}${XT('modal.assessmentsSub')}`, body, returnFocus, 'assessments');
}

function openExecAssessmentHelp(returnFocus){
  const body = `<div class="ex-pass-help">
    <p>${esc(XT('modal.assessmentHelpIntro'))}</p>
    <ol><li>${esc(XT('modal.assessmentStep1'))}</li><li>${esc(XT('modal.assessmentStep2'))}</li><li>${esc(XT('modal.assessmentStep3'))}</li></ol>
    <div class="ex-pass-formula">${esc(XT('modal.assessmentFormula'))}</div>
  </div>`;
  openExecModal(XT('modal.assessmentHelpTitle'), XT('modal.assessmentHelpSub'), body, returnFocus, 'assessmentHelp');
}

function openExecEfficiencyModal(returnFocus){
  const effAvg = EX.efficiencySummary?.eff ?? null;
  const h1Avg = EX.efficiencySummary?.h1 ?? null;
  const diff = EX.efficiencySummary?.diff ?? null;
  const rows = EX.efficiencyRows.map(x=>{
    const eff = x.eff==null?'–':f1(x.eff)+'%';
    const h1 = x.h1==null?'–':f1(x.h1)+'%';
    const diff = x.diff==null?'–':`${x.diff>=0?'▲ +':'▼ −'}${f1(Math.abs(x.diff))}`;
    return `<tr><td>${esc(x.bu)}</td><td class="n"><b>${esc(eff)}</b></td><td class="n">${esc(h1)}</td><td class="n">${esc(diff)}</td></tr>`;
  }).join('');
  const body = EX.efficiencyRows.length
    ? `<div class="ex-pass-summary"><div><span>${esc(XT('modal.overallEfficiency'))}</span><b>${effAvg==null?'–':f1(effAvg)+'%'}</b></div><div><span>${esc(XT('modal.overallH1'))}</span><b>${h1Avg==null?'–':f1(h1Avg)+'%'}</b></div><div><span>${esc(XT('modal.difference'))}</span><b>${diff==null?'–':`${diff>=0?'▲ +':'▼ −'}${f1(Math.abs(diff))}`}</b></div></div><div class="ex-pass-list"><table class="ex-pass-table"><thead><tr><th>${esc(XT('bu'))}</th><th class="n">${esc(XT('modal.efficiency'))}</th><th class="n">H1</th><th class="n">${esc(XT('modal.diff'))}</th></tr></thead><tbody>${rows}</tbody></table></div>`
    : `<div class="empty">${esc(XT('modal.noBUData'))}</div>`;
  openExecModal(XT('modal.efficiencyTitle'), XT('modal.efficiencySub'), body, returnFocus, 'efficiency');
}

function openExecEfficiencyHelp(returnFocus){
  const body = `<div class="ex-pass-help">
    <p>${esc(XT('modal.efficiencyHelpIntro'))}</p>
    <ol><li>${esc(XT('modal.efficiencyStep1'))}</li><li>${esc(XT('modal.efficiencyStep2'))}</li><li>${esc(XT('modal.efficiencyStep3'))}</li><li>${esc(XT('modal.efficiencyStep4'))}</li></ol>
    <div class="ex-pass-formula">${esc(XT('modal.efficiencyFormula'))}</div>
  </div>`;
  openExecModal(XT('modal.efficiencyHelpTitle'), XT('modal.efficiencyHelpSub'), body, returnFocus, 'efficiencyHelp');
}

function openExecPassHelp(returnFocus){
  const body = `<div class="ex-pass-help">
    <p>${esc(XT('modal.passHelpIntro'))}</p>
    <ol><li>${esc(XT('modal.passStep1'))}</li><li>${esc(XT('modal.passStep2'))}</li><li>${esc(XT('modal.passStep3'))}</li></ol>
    <div class="ex-pass-formula">${esc(XT('modal.passFormula'))}</div>
  </div>`;
  openExecModal(XT('modal.passHelpTitle'), XT('modal.passHelpSub'), body, returnFocus, 'passingHelp');
}
function restoreExecModal(kind, returnFocus){
  if (kind === 'buAuditorDetail') {
    const card = returnFocus?.isConnected ? returnFocus : [...document.querySelectorAll('[data-ex-bu-card]')].find(item=>item.dataset.exBuCard===EX.selectedBUAudit);
    const parent = openExecBuAuditModal(card);
    const button = [...(parent?.querySelectorAll('[data-ex-bu-auditor]')||[])].find(item=>item.dataset.exBuAuditor===EX.selectedAuditorAuditId);
    if (button) openExecBuAuditorModal(button);
    return;
  }
  if (kind === 'buAudit') {
    const card = returnFocus?.isConnected ? returnFocus : [...document.querySelectorAll('[data-ex-bu-card]')].find(item=>item.dataset.exBuCard===EX.selectedBUAudit);
    openExecBuAuditModal(card);
    return;
  }
  const openers = {
    passing:openExecPassModal,
    audit:openExecAuditModal,
    auditHelp:openExecAuditHelp,
    assessments:openExecAssessmentModal,
    assessmentHelp:openExecAssessmentHelp,
    efficiency:openExecEfficiencyModal,
    efficiencyHelp:openExecEfficiencyHelp,
    passingHelp:openExecPassHelp
  };
  const open = openers[kind];
  if (open) open(returnFocus);
}
function renderSR(){ if (!W.sr) return; $('#sr-slide').innerHTML = srMain(); lrScale(); }
async function srPrint(html, executive = false){
  $('#sr-print').innerHTML = html; document.body.classList.add('print-sr');
  if (executive) document.body.classList.add('print-exec');
  const done = () => { document.body.classList.remove('print-sr', 'print-exec'); $('#sr-print').innerHTML = ''; window.removeEventListener('afterprint', done); };
  try {
    await ensureReportPhotosLoaded($('#sr-print'));
    window.addEventListener('afterprint', done); setTimeout(() => window.print(), 300);
  } catch (error) {
    done();
    window.__showErr('Unable to prepare report images for printing: ' + (error.message || error));
  }
}
function bindExportMenu(exportButton,exportMenu,onSelect){
  document.body.appendChild(exportMenu);
  const positionMenu = () => {
    const r = exportButton.getBoundingClientRect(), w = exportMenu.offsetWidth, h = exportMenu.offsetHeight;
    exportMenu.style.left = `${Math.max(8, Math.min(r.right - w, innerWidth - w - 8))}px`;
    exportMenu.style.top = `${r.bottom + h + 8 <= innerHeight - 8 ? r.bottom + 8 : Math.max(8, r.top - h - 8)}px`;
  };
  const setMenuOpen = (open, returnFocus = false) => {
    exportMenu.hidden = !open;
    exportButton.setAttribute('aria-expanded', String(open));
    if (open) { positionMenu(); exportMenu.querySelector('[role="menuitem"]').focus(); }
    else if (returnFocus) exportButton.focus();
  };
  exportButton.addEventListener('click', () => setMenuOpen(exportMenu.hidden));
  exportMenu.addEventListener('click', e => {
    const option = e.target.closest('[role="menuitem"]');
    if (!option || !exportMenu.contains(option) || option.disabled) return;
    setMenuOpen(false, true);
    onSelect(option);
  });
  exportMenu.addEventListener('keydown', e => {
    const options = [...exportMenu.querySelectorAll('[role="menuitem"]:not(:disabled)')];
    const current = options.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setMenuOpen(false, true); return; }
    let next = current;
    if (e.key === 'ArrowDown') next = (current + 1) % options.length;
    else if (e.key === 'ArrowUp') next = (current - 1 + options.length) % options.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = options.length - 1;
    else return;
    e.preventDefault(); options[next].focus();
  });
  document.addEventListener('click', e => {
    if (!exportMenu.hidden && !exportMenu.contains(e.target) && !exportButton.contains(e.target)) setMenuOpen(false);
  });
  window.addEventListener('resize', () => { if (!exportMenu.hidden) positionMenu(); });
  window.addEventListener('scroll', () => { if (!exportMenu.hidden) positionMenu(); }, true);
}
function bindSR(){
  $('#sr-slide').addEventListener('click', e => {
    const help=e.target.closest('[data-top5-help]');
    if(help){openTop5Help(help.dataset.top5Help,help);return;}
    const issue = e.target.closest('[data-sr-issue]');
    if (issue) srIssueDetail(issue);
  });
  const exportButton = $('#sr-export-btn'), exportMenu = $('#sr-export-menu');
  bindExportMenu(exportButton, exportMenu, async option => {
    const action = option.dataset.export;
    if (action === 'png') {
      const s = document.querySelector('#sr-slide .slide');
      if (!s || !W.sr) return;
      option.disabled = true;
      try {
        await ensureReportPhotosLoaded($('#sr-slide'));
        const url = await slidePng(s), a = document.createElement('a');
        a.href = url; a.download = `NiSE_SummaryResult_${CUR_BU || 'All'}_${W.sr.p.short.replace(/\W+/g,'')}_${srLang().toUpperCase()}.png`;
        document.body.appendChild(a); a.click(); a.remove();
      } catch(e) { toast(String(e), { assertive: true }); }
      finally { option.disabled = false; }
    } else if (action === 'pdf' && W.sr) srPrint(srMain());
    else if (action === 'deck' && W.sr) srPrint(srOverview() + srMain() + srMatrix() + srPareto());
  });
  window.addEventListener('resize', () => { if (PAGE === 'period' || PAGE === 'exec') lrScale(); });
}

function sbTrendSVG(ser, H1, TG){
  const W0 = 860, H0 = 260, L = 40, R = 78, T = 14, B = 34, iw = W0-L-R, ih = H0-T-B;
  const x = i => L + (ser.length===1 ? iw/2 : i*iw/(ser.length-1)), y = v => T + (100-v)/100*ih;
  let g = '';
  [0,20,40,60,80,100].forEach(v => g += `<line x1="${L}" x2="${W0-R}" y1="${y(v)}" y2="${y(v)}" stroke="#e8ecf2"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="#7a8698">${v}%</text>`);
  ser.forEach((s,i)=> g += `<text x="${x(i)}" y="${H0-12}" text-anchor="middle" font-size="11" font-weight="${s.cur?700:400}" fill="${s.cur?'#1f2a44':'#7a8698'}">${esc(s.lab)}</text>`);
  const labs = [];
  const ref = (v, c, lab, target = false) => { if (v==null) return ''; labs.push({y:y(v), c, t:target ? periodText('target', {target:Math.round(v)}) : `${lab} ${Math.round(v)}%`}); return `<line x1="${L}" x2="${W0-R}" y1="${y(v)}" y2="${y(v)}" stroke="${c}" stroke-dasharray="5 4" stroke-width="1.5"/>`; };
  g += ref(H1, '#9aa3ae', 'H1') + ref(TG, '#1f2a44', '', true);
  const line = (key, c, mark) => {
    let d = '', open = false, pts = '';
    ser.forEach((s,i)=>{ const v = s[key]; if (v==null){ open=false; return; } d += (open?'L':'M')+x(i)+' '+y(v)+' '; open = true;
      const X = x(i), Y = y(v), tt = `<title>${esc(s.lab)}: ${f1(v)}%</title>`;
      pts += mark==='sq' ? `<rect x="${X-4.5}" y="${Y-4.5}" width="9" height="9" fill="${c}">${tt}</rect>` : mark==='dot' ? `<circle cx="${X}" cy="${Y}" r="5" fill="${c}" stroke="#fff" stroke-width="1.5">${tt}</circle>` : `<path d="M${X} ${Y-5.5}L${X+5.5} ${Y+4}L${X-5.5} ${Y+4}Z" fill="${c}">${tt}</path>`; });
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>${pts}`;
  };
  g += line('ms', '#2e7d4f', 'tri') + line('eff', '#B5531C', 'dot') + line('nise', '#1A4593', 'sq');
  const lastMs = [...ser].reverse().find(s=>s.ms!=null);
  if (lastMs) labs.push({y:y(lastMs.ms), c:'#2e7d4f', t:`MS ${f2(lastMs.ms)}%`});
  labs.sort((a,b)=>a.y-b.y).forEach((lb,i,arr)=>{ if (i && lb.y - arr[i-1].y < 13) lb.y = arr[i-1].y + 13; });
  labs.forEach(lb => g += `<text x="${W0-R+6}" y="${lb.y+4}" font-size="11" font-weight="600" fill="${lb.c}">${lb.t}</text>`);
  if (!ser.some(s=>s.nise!=null||s.eff!=null||s.ms!=null)) g += `<text x="${L+iw/2}" y="${T+ih/2}" text-anchor="middle" font-size="13" fill="#7a8698">${esc(periodText('noData'))}</text>`;
  return `<svg viewBox="0 0 ${W0} ${H0}" role="img" aria-label="${esc(periodText('trendAria'))}">${g}</svg>`;
}

const HEAT_PAGE_SIZE = 7;
let heatPage = 0;
function renderHeatmap(lineStats, days, cur){
  if (!cur.length) {
    $('#w-heat').innerHTML = i18nEmpty('common.noDataInPeriod');
    return;
  }
  const rows = lineStats.slice().sort((a,b)=>(b.a??-1)-(a.a??-1));
  const pageCount = Math.ceil(rows.length/HEAT_PAGE_SIZE);
  heatPage = Math.min(heatPage, Math.max(0,pageCount-1));
  const start = heatPage*HEAT_PAGE_SIZE;
  const table = `<table><thead><tr><th>${esc(periodText('line'))}</th>${days.map(d=>`<th class="n">${esc(localizedWeekday(pd(d),true))}<br><span style="font-weight:400">${dShort(d)}</span></th>`).join('')}<th class="n">${esc(periodText('heatAverage'))}</th><th class="n">${esc(periodText('vsPrevious'))}</th></tr></thead><tbody>${
    rows.slice(start,start+HEAT_PAGE_SIZE).map(x=>`<tr><td><b>${esc(x.l)}</b></td>${days.map(d=>{ const a = cur.find(y=>y.line===x.l&&y.date===d); return `<td class="n"><span class="cell ${cls(a?a.pct:null)}" style="min-width:${W.mode==='month'?'38px':'48px'}">${a?Math.round(a.pct):'–'}</span></td>`; }).join('')}<td class="n"><b>${x.a!=null?f1(x.a)+'%':'–'}</b></td><td class="n">${x.a!=null&&x.b!=null?arrow(x.a-x.b):'–'}</td></tr>`).join('')
  }</tbody></table>`;
  const range = periodText('showingRange', {from:start+1,to:Math.min(start+HEAT_PAGE_SIZE,rows.length),total:rows.length});
  const pager = pageCount > 1 ? `<div class="heat-page-controls">
    <button type="button" class="btn sm" data-heat-page="-1" ${heatPage===0?'disabled':''}>${esc(periodText('previous'))}</button>
    <span class="heat-page-number">${esc(periodText('pageOf', {current:heatPage+1,total:pageCount}))}</span>
    <button type="button" class="btn sm" data-heat-page="1" ${heatPage===pageCount-1?'disabled':''}>${esc(periodText('next'))}</button>
  </div>` : '';
  $('#w-heat').innerHTML = `${table}<div class="heat-pagination"><span>${esc(range)}</span>${pager}</div>`;
  $('#w-heat').querySelector('.heat-page-controls')?.setAttribute('aria-label', periodText('heatPageAria'));
  $('#w-heat').querySelectorAll('[data-heat-page]').forEach(button=>{
    button.addEventListener('click',()=>{
      heatPage += Number(button.dataset.heatPage);
    });
  });
}

function renderDetail(p, prev, uniq, type){
  heatPage = 0;
  const cur = uniq.filter(a=>OK_TYPE(a.type) && inBU(a.line) && isReportLine(a.line) && inQ(a,p)), old = prev ? uniq.filter(a=>OK_TYPE(a.type) && inBU(a.line) && isReportLine(a.line) && inQ(a,prev)) : [];
  const days = []; for (let d=p.from; d<=p.to; d=addD(d,1)) if (pd(d).getDay()!==0) days.push(d);
  const lines = SHOW_ALL_AUDIT_LINES
    ? [...new Set(cur.map(a=>a.line).filter(inBU))]
    : [...new Set([...BL(), ...cur.map(a=>a.line).filter(inBU)])];
  const lineStats = lines.map(l=>({l, a:avg(cur.filter(a=>a.line===l).map(a=>a.pct)), b:avg(old.filter(a=>a.line===l).map(a=>a.pct))}));
  const trendCur = uniq.filter(a=>OK_TYPE(a.type) && PERIOD_TREND.selectedBUs.has(buOf(a.line)) && isReportLine(a.line) && inQ(a,p));
  PERIOD_TREND.buAverages = new Map(buList().filter(b=>!isVer(b)).map(b=>[
    b,
    avg(trendCur.filter(a=>buOf(a.line)===b).map(a=>a.pct))
  ]));
  PERIOD_TREND.buSeries = new Map(buList().filter(b=>!isVer(b)).map(b=>[
    b,
    days.map(d=>avg(trendCur.filter(a=>a.date===d&&buOf(a.line)===b).map(a=>a.pct)))
  ]));
  syncPeriodBUFilter();
  if (PERIOD_TREND.mode==='line') {
    const trendLines = [...new Set(trendCur.map(a=>a.line))]
      .sort((a,b)=>lineNumber(a)-lineNumber(b)||lineResultBURank(a)-lineResultBURank(b)||a.localeCompare(b,undefined,{numeric:true}));
    const lineAverages = new Map(trendLines.map(line=>[
      line,
      avg(trendCur.filter(a=>a.line===line).map(a=>a.pct))
    ]));
    PERIOD_TREND.lineSeries = new Map(trendLines.map(line=>[
      line,
      days.map(d=>avg(trendCur.filter(a=>a.date===d&&a.line===line).map(a=>a.pct)))
    ]));
    PERIOD_TREND.lineAverages = lineAverages;
    syncPeriodTrendLinePicker(trendLines, lineAverages, PERIOD_TREND.lineSeries);
    PERIOD_TREND.series = trendLines.filter(line=>PERIOD_TREND.selectedLines.has(line)).map(line=>({
      line,
      bu:buOf(line),
      label:line,
      ser:days.map(d=>({d,v:avg(trendCur.filter(a=>a.date===d&&a.line===line).map(a=>a.pct))}))
    })).filter(x=>x.ser.some(s=>s.v!=null));
  } else {
    const trendBUs = buList().filter(b=>!isVer(b)&&PERIOD_TREND.selectedBUs.has(b));
    PERIOD_TREND.series = trendBUs.map(bu=>({
      bu,
      label:bu,
      ser:days.map(d=>({d,v:avg(trendCur.filter(a=>a.date===d&&buOf(a.line)===bu).map(a=>a.pct))}))
    })).filter(x=>x.ser.some(s=>s.v!=null));
  }
  const trendChart = $('#w-trend');
  const renderTrend = () => {
    if (!trendChart) return;
    if (!PERIOD_TREND.series.length) {
      trendChart.innerHTML = i18nEmpty('common.noDataInPeriod');
      return;
    }
    if (!trendChart.querySelector('canvas')) {
      trendChart.innerHTML = `<div class="period-trend-legend" aria-label="${esc(periodText('trend'))}"></div><canvas id="w-trend-canvas" role="img" aria-label="${esc(periodText('dailyTrendAria'))}"></canvas>`;
    }
    const legend = trendChart.querySelector('.period-trend-legend');
    if (legend) {
      legend.innerHTML = PERIOD_TREND.series.map((item,index)=>`<span><i style="background:${PERIOD_TREND.mode==='line'?periodLineColor(index):periodTrendColor(item.bu)}"></i>${esc(item.label)}</span>`).join('');
    }
    drawPeriodTrend(trendChart.querySelector('canvas'), PERIOD_TREND.series);
  };
  renderTrend();
  if (PERIOD_TREND.observer) PERIOD_TREND.observer.disconnect();
  PERIOD_TREND.size = '';
  if ('ResizeObserver' in window) {
    PERIOD_TREND.observer = new ResizeObserver(entries => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const size = `${Math.round(rect.width)}x${Math.round(rect.height)}`;
      if (size === PERIOD_TREND.size) return;
      PERIOD_TREND.size = size;
      renderTrend();
    });
    PERIOD_TREND.observer.observe(trendChart);
  }
  const lost = ITEMS.map(it=>({it, lost:0, n:0, failedDays:[], detailByDay:new Map()}));
  cur.forEach(a=>a.scores.forEach((v,i)=>{
    const results = a.members.map(member=>member.scores[i]).filter(score=>score===0||score===1);
    if (results.length) {
      const key = JSON.stringify([a.line,a.date]);
      let detail = lost[i].detailByDay.get(key);
      if (!detail) {
        detail = {line:a.line,date:a.date,results:[],hasFailure:false};
        lost[i].detailByDay.set(key,detail);
      }
      detail.results.push(...results);
      if (results.includes(0)) detail.hasFailure = true;
    }
    if (v===0) { lost[i].lost++; lost[i].n++; }
  }));
  lost.forEach(item=>{
    item.failedDays = [...item.detailByDay.values()]
      .filter(detail=>detail.hasFailure)
      .map(({hasFailure,...detail})=>detail);
    delete item.detailByDay;
  });
  const top = lost.filter(x=>x.lost).sort((a,b)=>b.lost-a.lost).slice(0,10);
  const totalTopLost = top.reduce((sum,item)=>sum+item.lost,0);
  let cumulativeFailures = 0;
  top.forEach(item=>{
    cumulativeFailures += item.lost;
    item.cumulativePct = totalTopLost ? Math.round(cumulativeFailures/totalTopLost*100) : 0;
  });
  PERIOD_PARETO.items = top;
  $('#w-pareto').innerHTML = top.length ? paretoSVG(top) : `<div class="empty">${esc(periodText('noFailedCriteria'))}</div>`;
  syncPeriodTrendHeight();
}

/* =================== charts =================== */
function drawPeriodTrend(canvas, series){
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect(), width = Math.max(320, Math.round(rect.width)), height = Math.max(180, Math.round(rect.height));
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width*dpr);
  canvas.height = Math.round(height*dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,width,height);
  const ser = series[0]?.ser || [];
  const values = series.flatMap(item=>item.ser.map(s=>s.v)).filter(v=>v!=null);
  const dataMin = values.length ? Math.min(...values) : 0;
  const dataMax = values.length ? Math.max(...values) : 100;
  const pad = values.length ? Math.max(2,(dataMax-dataMin)*0.12) : 10;
  const lo = Math.min(TARGET, Math.max(0, Math.floor((dataMin-pad)/5)*5));
  const hi = Math.max(TARGET, Math.min(100, Math.ceil((dataMax+pad)/5)*5));
  const range = Math.max(5, hi-lo);
  const L = 48, R = 58, T = 18, B = 42, iw = width-L-R, ih = height-T-B;
  const x = i => L+(ser.length===1?iw/2:i*iw/(ser.length-1)), y = v => T+(hi-v)/range*ih;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#e8ecf2';
  ctx.lineWidth = 1;
  for (let i=0;i<=4;i++) {
    const v=lo+(hi-lo)*i/4, yy=y(v);
    ctx.beginPath(); ctx.moveTo(L,yy); ctx.lineTo(width-R,yy); ctx.stroke();
    ctx.fillStyle='#7a8698'; ctx.fillText(f1(v),L-8,yy);
  }
  ctx.strokeStyle='#1f8a5b'; ctx.setLineDash([5,4]); ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(L,y(TARGET)); ctx.lineTo(width-R,y(TARGET)); ctx.stroke(); ctx.setLineDash([]);
  ctx.textAlign='right'; ctx.fillStyle='#1f8a5b'; ctx.font='600 11px sans-serif'; ctx.fillText(periodText('target', {target:TARGET}),width-R,y(TARGET)-7);
  ctx.textAlign='center'; ctx.textBaseline='top'; ctx.fillStyle='#7a8698'; ctx.font='11px sans-serif';
  const step=Math.ceil(ser.length/16);
  ser.forEach((s,i)=>{ if(i%step===0) ctx.fillText(dShort(s.d),x(i),height-24); });
  series.forEach((item,index)=>{
    const color = PERIOD_TREND.mode==='line' ? periodLineColor(index) : periodTrendColor(item.bu);
    ctx.strokeStyle=color; ctx.lineWidth=2.5; ctx.lineJoin='round'; ctx.lineCap='round';
    ctx.beginPath(); let open=false;
    item.ser.forEach((s,i)=>{ if(s.v==null) return; const xx=x(i), yy=y(s.v); if(open) ctx.lineTo(xx,yy); else ctx.moveTo(xx,yy); open=true; });
    ctx.stroke();
    item.ser.forEach((s,i)=>{
      if(s.v==null) return;
      const xx=x(i), yy=y(s.v);
      ctx.beginPath(); ctx.arc(xx,yy,4.5,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
      if(series.length===1 && ser.length<=8){ ctx.textAlign='center'; ctx.textBaseline='bottom'; ctx.fillStyle='#16202e'; ctx.font='600 11.5px sans-serif'; ctx.fillText(f1(s.v),xx,yy-8); }
    });
  });
}
function dailyWeeklyLineSVG(series, days, chartWidth = 760, chartHeight = 220){
  const W0 = 760, H0 = chartWidth && chartHeight ? Math.max(180, Math.round(W0*chartHeight/chartWidth)) : 220;
  const L = 62, R = 22, T = 18, B = 44;
  const iw = W0-L-R, ih = H0-T-B;
  const pointX = i => L+(days.length===1?iw/2:i*iw/(days.length-1));
  const values = series.flatMap(x=>x.values.map(v=>v.value)).filter(v=>v!=null);
  const dataMin = values.length ? Math.min(...values) : 0;
  const dataMax = values.length ? Math.max(...values) : 100;
  const pad = values.length ? Math.max(2, (dataMax-dataMin)*0.12) : 10;
  const lo = Math.min(TARGET, Math.max(0, Math.floor((dataMin-pad)/5)*5));
  const hi = Math.max(TARGET, Math.min(100, Math.ceil((dataMax+pad)/5)*5));
  const range = Math.max(5, hi-lo);
  const y = v => T+(hi-v)/range*ih;
  let grid = '';
  const tickCount = 4;
  for (let i=0;i<=tickCount;i++){
    const v = lo+(range*i/tickCount), yy = y(v);
    grid += `<line class="daily-weekly-grid" x1="${L}" x2="${W0-R}" y1="${yy}" y2="${yy}"/><text class="daily-weekly-axis" x="${L-8}" y="${yy+4}" text-anchor="end">${f1(v)}%</text>`;
  }
  const targetY = y(TARGET);
  grid += `<line class="daily-weekly-target" x1="${L}" x2="${W0-R}" y1="${targetY}" y2="${targetY}"/><text class="daily-weekly-target-label" x="${W0-R}" y="${targetY-5}" text-anchor="end">${esc(rT('reports.daily.targetLineLabel', {target:TARGET}))}</text>`;
  days.forEach((d,i)=>grid += `<text class="daily-weekly-axis" x="${pointX(i)}" y="${H0-12}" text-anchor="middle">${esc(dShort(d))}</text>`);
  const palette = ['#1A4593','#127A86','#9A6A00','#5A3EA0','#B5531C','#2E7D4E','#D14A4A','#4D86C6','#8B5CF6','#0F766E'];
  const lines = series.map((seriesItem,index)=>{
    const color = palette[index%palette.length];
    let path = '', open = false;
    seriesItem.values.forEach(item=>{
      if (item.value == null) return;
      const i = days.indexOf(item.date);
      path += `${open?'L':'M'}${pointX(i)} ${y(item.value)} `;
      open=true;
    });
    const points = seriesItem.values.map(item=>{
      if (item.value == null) return '';
      const i = days.indexOf(item.date);
      return `<circle class="daily-weekly-point" cx="${pointX(i)}" cy="${y(item.value)}" r="5" style="stroke:${color}"><title>${esc(rT('reports.daily.weeklyPointTitle', {line:seriesItem.l,date:dTH(item.date),score:f1(item.value)}))}</title></circle>`;
    }).join('');
    return `<g aria-label="${esc(seriesItem.l)}"><path class="daily-weekly-line" d="${path}" style="stroke:${color}"/>${points}</g>`;
  }).join('');
  return `<svg class="daily-weekly-svg" viewBox="0 0 ${W0} ${H0}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(rT('reports.daily.weeklyChartAria'))}">${grid}${lines}</svg>`;
}
function openParetoHelp(returnFocus){
  const steps = [1,2,3,4].map(index=>periodText(`paretoHelpStep${index}`));
  const body = `<div class="top5-help">
    <p class="top5-help-intro">${esc(periodText('paretoHelpIntro'))}</p>
    <div class="top5-help-steps">${steps.map((step,index)=>`<div class="top5-help-step"><span>${index+1}</span><p>${esc(step)}</p></div>`).join('')}</div>
    <div class="top5-help-formula"><span>${esc(periodText('paretoHelpFormulaTitle'))}</span><strong>${esc(periodText('paretoHelpFailureFormula'))}</strong></div>
    <div class="top5-help-formula"><span>${esc(periodText('paretoHelpCumulativeTitle'))}</span><strong>${esc(periodText('paretoHelpCumulativeFormula'))}</strong></div>
  </div>`;
  openExecModal(periodText('paretoHelpTitle'),periodText('paretoHelpSub'),body,returnFocus);
}

function openParetoDetail(item, returnFocus){
  const topic = TOPIC[item.it.topic];
  const [topicTitle] = tTopic(topic.no,topic.t,topic.sub,ITEMS.slice(topic.first,topic.first+topic.n).map(entry=>entry.t));
  const criterion = tCriterion(item.it);
  const rows = (item.failedDays || []).map(entry=>{
    const passCount = entry.results.filter(score=>score===1).length;
    const failCount = entry.results.filter(score=>score===0).length;
    const result = passCount && failCount
      ? periodText('paretoResultMixed',{pass:fmtInt(passCount),fail:fmtInt(failCount)})
      : passCount
        ? periodText('paretoResultPass',{count:fmtInt(passCount)})
        : periodText('paretoResultFail',{count:fmtInt(failCount)});
    const resultClass = passCount && failCount ? 'is-mixed' : passCount ? 'is-pass' : 'is-fail';
    return `<tr><td>${esc(buOf(entry.line)||'–')}</td><td>${esc(lineLab(entry.line))}</td><td>${esc(dTH(entry.date))}</td><td><span class="pareto-result ${resultClass}">${esc(result)}</span></td></tr>`;
  });
  const buCards = BU_ORDER.slice(0,6).map(bu=>{
    const failures = (item.failedDays || []).reduce((count,entry)=>{
      if (buOf(entry.line)!==bu) return count;
      return count + entry.results.filter(score=>score===0).length;
    },0);
    return `<div class="pareto-bu-card"><span>${esc(buName(bu))}</span><b>${fmtInt(failures)}</b><small>${esc(periodText('paretoBuFailureLabel'))}</small></div>`;
  }).join('');
  const body = `<div class="pareto-bu-dashboard">${buCards}</div>
    <div class="ex-pass-list pareto-detail-list"><table class="ex-pass-table pareto-detail-table">
      <thead><tr><th>${esc(periodText('bu'))}</th><th>${esc(periodText('line'))}</th><th>${esc(periodText('paretoDate'))}</th><th>${esc(periodText('paretoResultHeader'))}</th></tr></thead>
      <tbody data-pareto-detail-rows></tbody>
    </table></div>
    <div class="pareto-detail-pagination" data-pareto-pagination>
      <button type="button" class="btn sm" data-pareto-page="-1">${esc(periodText('previous'))}</button>
      <span data-pareto-page-label></span>
      <button type="button" class="btn sm" data-pareto-page="1">${esc(periodText('next'))}</button>
    </div>`;
  const modal = openExecModal(`${item.it.no} · ${topicTitle}: ${criterion}`,periodText('paretoDetailSub',{count:fmtInt(item.lost)}),body,returnFocus);
  modal.querySelector('.ex-pass-modal').classList.add('pareto-detail-modal');
  const pageSize = 10, pageCount = Math.max(1,Math.ceil(rows.length/pageSize));
  const tbody = modal.querySelector('[data-pareto-detail-rows]');
  const pagination = modal.querySelector('[data-pareto-pagination]');
  const pageLabel = modal.querySelector('[data-pareto-page-label]');
  let page = 0;
  const renderPage = () => {
    tbody.innerHTML = rows.slice(page*pageSize,(page+1)*pageSize).join('');
    pagination.hidden = rows.length <= pageSize;
    pagination.querySelector('[data-pareto-page="-1"]').disabled = page === 0;
    pagination.querySelector('[data-pareto-page="1"]').disabled = page >= pageCount-1;
    pageLabel.textContent = periodText('pageOf',{current:fmtInt(page+1),total:fmtInt(pageCount)});
  };
  pagination.addEventListener('click',event=>{
    const button = event.target.closest('[data-pareto-page]');
    if (!button || button.disabled) return;
    page += Number(button.dataset.paretoPage);
    renderPage();
  });
  renderPage();
}

function paretoSVG(top){
  const W0 = 1000, H0 = 600, L = 58, R = 58, T = 38, B = 100;
  const plotW = W0-L-R, plotH = H0-T-B, baseY = T+plotH, slotW = plotW/top.length;
  const barW = Math.min(54, slotW*.58), max = Math.ceil(top[0].lost/10)*10;
  const totalTopLost = top.reduce((sum,x)=>sum+x.lost,0);
  let grid = '', bars = '', markers = '', line = '', cum = 0;
  [0,20,40,60,80,100].forEach(p=>{
    const y = baseY-(p/100)*plotH;
    grid += `<line x1="${L}" x2="${W0-R}" y1="${y}" y2="${y}" stroke="${p===0?'#cfd7e2':'#e8ecf2'}"/>
      <text x="${L-10}" y="${y+4}" text-anchor="end" font-size="12" fill="#7a8698">${Math.round(max*p/100)}</text>
      <text x="${W0-R+10}" y="${y+4}" font-size="12" fill="#7a8698">${p}%</text>`;
  });
  top.forEach((x,i)=>{
    cum += x.lost;
    const cx = L+slotW*(i+.5), barH = (x.lost/max)*plotH, y = baseY-barH;
    const pct = Math.round(cum/totalTopLost*100), py = baseY-(cum/totalTopLost)*plotH;
    const topic = TOPIC[x.it.topic], [topicTitle] = tTopic(topic.no, topic.t, topic.sub, ITEMS.slice(topic.first, topic.first + topic.n).map(item=>item.t));
    const criterion = tCriterion(x.it), label = criterion.length > 12 ? criterion.slice(0,11)+'…' : criterion;
    const ariaLabel = periodText('issueTitle', {item:x.it.no,topic:topicTitle,criterion,count:x.n});
    bars += `<g class="pareto-bar" data-pareto-index="${i}" tabindex="0" role="button" aria-haspopup="dialog" aria-label="${esc(ariaLabel)}"><title>${esc(ariaLabel)}</title>
      <rect x="${cx-barW/2}" y="${y}" width="${barW}" height="${barH}" rx="5" fill="${i<3?'#1A4593':'#9fb4d9'}"/>
      <text x="${cx}" y="${y-8}" text-anchor="middle" font-size="14" font-weight="600" fill="#465467">${x.n}</text>
      <text x="${cx}" y="${baseY+22}" text-anchor="middle" font-size="12" font-weight="600" fill="#16202e">${esc(x.it.no)}</text>
      <text x="${cx}" y="${baseY+42}" text-anchor="middle" font-size="11.5" fill="#7a8698">${esc(label)}</text></g>`;
    line += `${i?'L':'M'}${cx} ${py} `;
    markers += `<g aria-hidden="true"><circle cx="${cx}" cy="${py}" r="4" fill="#fff" stroke="#d88919" stroke-width="2"/>
      <text x="${cx}" y="${Math.max(T+15,py-11)}" text-anchor="middle" font-size="12" fill="#a86a0c">${pct}%</text></g>`;
  });
  return `<svg viewBox="0 0 ${W0} ${H0}" role="img" aria-label="${esc(periodText('paretoAria'))}">
    ${grid}${bars}<path d="${line}" fill="none" stroke="#d88919" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/>${markers}</svg>`;
}

/* =================== router & init =================== */
const IMP_ON = false;   /* v7.2: BU ประเมินตนเอง · ปิดหน้า Improvement */
const ADMIN_PAGES = ['line-model','auditors','assessment','administration'];
const PAGES = ['home','assess','daily','line','action','period','exec',...ADMIN_PAGES];
let ACTION_VIEW = 'open';
let ACTION_MENU_OPEN = false;
let ADMIN_MENU_OPEN = false;
/* วันที่ของหน้ารายงานใช้ร่วมกัน: เลือกวันในหน้าไหน หน้าอื่นก็เปิดวันเดียวกัน (Improvement / รายงาน / Line Result / Action Plan) */
const RD_ID = { improve:'im-date', daily:'d-date', line:'lr-date', action:'ap-date' };
let REPORT_DATE = '';
let PAGE = null;
function scrollActiveTabIntoView(){
  const tabs = document.querySelector('.tabs');
  const active = tabs.querySelector('[aria-current="page"]');
  if (!active || tabs.scrollWidth <= tabs.clientWidth) return;
  const tabsRect = tabs.getBoundingClientRect(), activeRect = active.getBoundingClientRect();
  if (activeRect.left < tabsRect.left || activeRect.right > tabsRect.right) {
    tabs.scrollBy({
      left: activeRect.left - tabsRect.left - (tabs.clientWidth - activeRect.width) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  }
}
function positionTabSubmenu(trigger, submenu){
  if (!trigger || !submenu || submenu.hidden) return;
  submenu.classList.add('is-floating');
  const triggerRect = trigger.getBoundingClientRect();
  submenu.style.setProperty('--tab-trigger-width', `${triggerRect.width}px`);
  const menuRect = submenu.getBoundingClientRect();
  const left = Math.max(8, Math.min(triggerRect.left, window.innerWidth - menuRect.width - 8));
  const top = triggerRect.bottom + menuRect.height <= window.innerHeight - 8
    ? triggerRect.bottom - 1
    : Math.max(8, triggerRect.top - menuRect.height + 1);
  submenu.style.left = `${left}px`;
  submenu.style.top = `${top}px`;
}
function positionOpenTabSubmenus(){
  if (ACTION_MENU_OPEN) positionTabSubmenu($('#action-tab [data-p="action"]'), $('#action-submenu'));
  if (ADMIN_MENU_OPEN) positionTabSubmenu($('#admin-tab-trigger'), $('#admin-submenu'));
}
function syncHeaderPageControls(page){
  const shell = $('#hdr-page-controls');
  const target = shell.querySelector(`[data-header-page="${page}"]`);
  shell.querySelectorAll('[data-header-page]').forEach(control => { control.hidden = control !== target; });
  shell.hidden = !target;
  if (!target) return;
  if (page === 'home') {
    target.appendChild($('#home-week-picker'));
    return;
  }
  const ids = {
    period:['#w-mode','#w-week-picker','#w-period'],
    exec:['#ex-mode','#ex-week-picker','#ex-period']
  }[page];
  if (ids) {
    ids.forEach(selector => target.appendChild($(selector)));
    target.appendChild($(`#${page === 'period' ? 'sr-export-btn' : 'ex-export-btn'}`).closest('.sr-export'));
  }
  else if (page === 'daily' || page === 'line') {
    target.appendChild($(`#${page === 'daily' ? 'd-date' : 'lr-date'}`).closest('[data-date-control]'));
    if (page === 'line') target.appendChild($('#lr-line-picker'));
    target.appendChild($(`#${page === 'daily' ? 'd-pdf' : 'lr-png'}`));
  } else if (page === 'action') {
    target.appendChild($('#ap-date').closest('[data-date-control]'));
    ['#ap-line-picker','#ap-filter','#ap-pdf'].forEach(selector => target.appendChild($(selector)));
  }
}
function route(force){
  const want = force || location.hash.slice(1);
  if (want === 'assess' && !AUDITOR_SESSION) {
    try { history.replaceState(null, '', '#home'); } catch(e) {}
    toast(MT('auditorAuth.signInRequired'), { assertive: true });
  }
  const actionRoute = want === 'action-open' || want === 'action-close';
  if (actionRoute) ACTION_VIEW = want === 'action-close' ? 'close' : 'open';
  else if (want === 'action' && PAGE !== 'action') ACTION_VIEW = 'open';
  const p = want === 'assess' && !AUDITOR_SESSION ? 'home' : actionRoute ? 'action' : PAGES.includes(want) && (!ADMIN_PAGES.includes(want) || isAdmin()) ? want : 'home';
  if (p !== 'action') ACTION_MENU_OPEN = false;
  if (!ADMIN_PAGES.includes(p) && p !== 'action') ADMIN_MENU_OPEN = false;
  PAGE = p;
  syncHeaderPageControls(p);
  PAGES.forEach(x=>$('#p-'+x).classList.toggle('on', x===p));
  document.querySelectorAll('.tabs [data-p]').forEach(a=>a.setAttribute('aria-current', a.dataset.p===p ? 'page' : 'false'));
  const actionSubmenu = $('#action-submenu');
  actionSubmenu.hidden = !ACTION_MENU_OPEN;
  $('#action-tab [data-p="action"]').setAttribute('aria-expanded', String(ACTION_MENU_OPEN));
  actionSubmenu.querySelectorAll('[data-action-view]').forEach(a => a.setAttribute('aria-current', p === 'action' && a.dataset.actionView === ACTION_VIEW ? 'page' : 'false'));
  const adminSubmenu = $('#admin-submenu');
  adminSubmenu.hidden = !ADMIN_MENU_OPEN || !isAdmin();
  $('#admin-tab-trigger').setAttribute('aria-current', String(ADMIN_PAGES.includes(p) ? 'page' : 'false'));
  $('#admin-tab-trigger').setAttribute('aria-expanded', String(ADMIN_MENU_OPEN && isAdmin()));
  adminSubmenu.querySelectorAll('[data-p]').forEach(a => a.setAttribute('aria-current', a.dataset.p === p ? 'page' : 'false'));
  scrollActiveTabIntoView();
  $('#bar').hidden = p !== 'assess';
  if (!READY) return;
  syncRoute(p);
  if (RD_ID[p] && REPORT_DATE) $('#' + RD_ID[p]).value = REPORT_DATE;
  if (p === 'home') renderHome();
  if (p === 'assess') {
    const today = currentDate();
    if ($('#f-date').value !== today) { $('#f-date').value = today; draftSwitch(); }
    fillLeader(); updateTotals();
  }
  if (p === 'daily') renderDaily();
  if (p === 'period') renderPeriod();
  if (p === 'exec') renderExec();
  if (p === 'line') renderLR();
  if (p === 'action') renderAP();
  if (p === 'improve') renderIMP();
  if (p === 'line-model') refreshLineModelsFromFile();
  if (p === 'auditors') renderAuditorPage();
  if (p === 'assessment') renderAssessmentPage();
  if (p === 'administration') renderAdministrationPage();
  if (READY) applyLang();
}
// Apps Script adds <base target="_top">, so plain #links would change the outer page: route in-page instead
function syncRoute(p){ if (p === 'assess' && syncKeyNow()) syncStart(); else if (p !== 'assess') syncStop(); }
function go(p){ try { history.replaceState(null, '', '#'+p); } catch(e) {} route(p); window.scrollTo(0,0); }
function showErr(msg, key, params){ window.__showErr(msg, key, params); }
function placeKT(){
  const mob = window.matchMedia('(max-width:760px)').matches, root = document.querySelector(mob ? '.kt-mob' : '.kt-desk');
  if (!root || placeKT.mode === mob) return; placeKT.mode = mob;
  root.querySelectorAll('[data-slot]').forEach(td => { const el = document.getElementById(td.dataset.slot); if (el) td.appendChild(el); });
}
function setHH(){ document.documentElement.style.setProperty('--hh', document.querySelector('.hdr').offsetHeight+'px'); }
let READY = false;
function activeReportSnapshotRange(){
  if (PAGE === 'period' && W.list.length) {
    const idx = +$('#w-period').value || 0, p = W.list[idx];
    const tq = W.list.slice(idx, idx + (W.mode === 'week' ? 8 : 6)).reverse();
    return p && tq.length ? {from:tq[0].from, to:p.to, summary:false} : null;
  }
  if (PAGE === 'exec' && EX.list.length) {
    const idx = +$('#ex-period').value || 0, p = EX.list[idx];
    const tq = EX.list.slice(idx, idx + (EX.mode === 'week' ? 8 : 6)).reverse();
    return p && tq.length ? {from:tq[0].from, to:p.to, summary:true} : null;
  }
  return null;
}
async function init(){
  window.__APP_OK = true;
  REPORT_PHOTO_LOADER = initReportPhotoLoader();
  let reportRefreshNoticeAt = 0;
  window.addEventListener('nise:report-snapshot-updated', event => {
    if (!READY) return;
    const activeRange = activeReportSnapshotRange(), updatedRange = event.detail || {};
    if (!activeRange || activeRange.from !== updatedRange.from ||
      activeRange.to !== updatedRange.to || activeRange.summary !== updatedRange.summary) return;
    clearCache();
    if (PAGE === 'period') renderPeriod();
    else if (PAGE === 'exec') renderExec();
  });
  window.addEventListener('nise:report-refresh-failed', () => {
    const now = Date.now();
    if (now - reportRefreshNoticeAt < 30000) return;
    reportRefreshNoticeAt = now;
    toast(I18N.t('common.reportRefreshFailed'));
  });
  $('#app-version').textContent = window.APP_VER;
  updateMobileMenuToggleLabel();
  updateLanguageToggleLabel();
  updateThemeToggleLabel();
  refreshAPActionCountLabels();
  window.addEventListener('resize', () => { setHH(); placeKT(); scrollActiveTabIntoView(); positionOpenTabSubmenus(); });
  document.querySelector('.tabs').addEventListener('scroll', positionOpenTabSubmenus, {passive:true});
  window.addEventListener('scroll', positionOpenTabSubmenus, {passive:true});
  placeKT();
  setHH();
  $('#admin-btn').addEventListener('click', adminModal);
  document.addEventListener('click', event => {
    const reportPhoto = event.target instanceof Element
      ? event.target.closest('[data-report-photo-open]')
      : null;
    if (reportPhoto) apZoom(reportPhoto.dataset.reportPhotoOpen, reportPhoto.dataset.cap);
  });
  document.querySelectorAll('.tabs a[data-p]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.dataset.p); }));
  $('#action-tab [data-p="action"]').addEventListener('click', () => {
    ACTION_MENU_OPEN = !ACTION_MENU_OPEN;
    $('#action-submenu').hidden = !ACTION_MENU_OPEN;
    $('#action-tab [data-p="action"]').setAttribute('aria-expanded', String(ACTION_MENU_OPEN));
    if (ACTION_MENU_OPEN) {
      setAPActionCounts(null, null);
      if (READY) renderAP();
      requestAnimationFrame(positionOpenTabSubmenus);
    }
  });
  document.addEventListener('click', e => {
    if (!ACTION_MENU_OPEN || e.target.closest('#action-tab')) return;
    ACTION_MENU_OPEN = false;
    $('#action-submenu').hidden = true;
    $('#action-tab [data-p="action"]').setAttribute('aria-expanded', 'false');
  });
  $('#admin-tab-trigger').addEventListener('click', () => {
    ADMIN_MENU_OPEN = !ADMIN_MENU_OPEN;
    $('#admin-submenu').hidden = !ADMIN_MENU_OPEN;
    $('#admin-tab-trigger').setAttribute('aria-expanded', String(ADMIN_MENU_OPEN));
    if (ADMIN_MENU_OPEN) requestAnimationFrame(positionOpenTabSubmenus);
  });
  document.addEventListener('click', e => {
    if (!ADMIN_MENU_OPEN || e.target.closest('#admin-tab')) return;
    ADMIN_MENU_OPEN = false;
    $('#admin-submenu').hidden = true;
    $('#admin-tab-trigger').setAttribute('aria-expanded', 'false');
  });
  $('#action-submenu').addEventListener('click', e => {
    const link = e.target.closest('[data-action-view]');
    if (!link) return;
    e.preventDefault();
    ACTION_MENU_OPEN = false;
    go(`action-${link.dataset.actionView}`);
  });
  $('#ap-open-history').addEventListener('click', showAPPreviousOpen);
  window.addEventListener('hashchange', () => route());
  bindManagePagination();
  bindAdministrationForms();
  const requestedPage = location.hash.slice(1);
  route();                                  // show the page shell right away
  try {
    ADMIN_SESSION = await window.NiseSupabase.getCurrentAdmin();
    if (ADMIN_SESSION && ADMIN_PAGES.includes(requestedPage)) route(requestedPage);
  } catch (error) {
    showErr(error.message || error);
  }
  try {
    const cfg = await call('getConfig');
    applyConfig(cfg);
    $('#f-date').value = reportToday();
    $('#d-date').value = reportToday();
  } catch(e) {
    showErr(e.message || e, 'common.staticDataLoadFailed', {error:String(e.message || e)});
  }
  try {
    configureAssessment(await call('getAssessment'));
  } catch(e) {
    showErr(e.message || e, 'common.assessmentLoadFailed', {error:String(e.message || e)});
    READY = true;
    document.body.classList.remove('is-loading');
    applyAdmin();
    route(PAGE);
    return;
  }
  try {
    initAssess();
    HOME_WEEK.selectedDate = reportToday();
    bindWeekPicker('home', HOME_WEEK, () => { renderWeekPicker('home', HOME_WEEK); renderBUs(); });
    renderWeekPicker('home', HOME_WEEK);
    bindHome(); applyLang();
    bindDateControls();
    $('#d-date').addEventListener('change', renderDaily);
    bindDaily(); bindLR(); bindIMP(); bindAP(); bindSR(); bindExec();
    /* แถบเลือก BU บนหน้ารายงาน: ผลของ BU ใคร BU มัน */
    buildBuBars();
    bindWeekPicker('w', W, ()=>{ fillPeriods(); renderPeriod(); });
    fillPeriods();
    $('#w-mode').addEventListener('click', e=>{ const b = e.target.closest('button'); if (!b) return; W.mode = b.dataset.v; document.querySelectorAll('#w-mode button').forEach(x=>x.setAttribute('aria-pressed', String(x===b))); fillPeriods(); renderPeriod(); });
    $('#w-period').addEventListener('change', renderPeriod);
  } catch(e) { showErr(e.message || e); }
  READY = true;
  document.body.classList.remove('is-loading');
  applyAdmin();
  route(PAGE);
  if (ACTION_MENU_OPEN && PAGE !== 'action') renderAP();
}
init();
