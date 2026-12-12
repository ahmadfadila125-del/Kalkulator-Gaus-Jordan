
// =====================================
// DAFTAR NAMA VARIABEL
// =====================================

const NAMA_VARIABEL = ["x", "y", "z", "w", "v", "u"];


// =====================================
// MEMBUAT INPUT MATRIKS
// =====================================

function buatMatriks() {

    const n = Number(
        document.getElementById("jumlah").value
    );

    const container =
        document.getElementById("matriks-input");

    let html = `
        <div class="matrix" style="--cols:${n + 1}">
    `;

    for (let i = 0; i < n; i++) {

        html += `<div class="matrix-row">`;

        for (let j = 0; j <= n; j++) {

            const label = j === n
                ? "Konstanta"
                : NAMA_VARIABEL[j];

            html += `
                <input
                    type="number"
                    step="any"
                    id="m-${i}-${j}"
                    placeholder="${label}"
                    aria-label="Baris ${i + 1}, kolom ${j + 1}"
                    class="${j === n ? 'konstanta' : ''}"
                >
            `;
        }

        html += `</div>`;
    }

    html += `</div>`;

    container.innerHTML = html;
}


// =====================================
// FORMAT ANGKA
// =====================================

function formatAngka(value) {

    if (Math.abs(value) < 1e-9) {
        value = 0;
    }

    return Number(value.toFixed(6));
}


// =====================================
// MENAMPILKAN MATRIKS
// =====================================

function tampilMatriks(A) {

    let html = `
        <table class="matrix-table">
            <tbody>
    `;

    A.forEach(row => {

        html += "<tr>";

        row.forEach(value => {

            html += `
                <td>${formatAngka(value)}</td>
            `;
        });

        html += "</tr>";
    });

    html += `
            </tbody>
        </table>
    `;

    return html;
}


// =====================================
// MENGAMBIL DATA INPUT
// =====================================

function ambilMatriks() {

    const n = Number(
        document.getElementById("jumlah").value
    );

    const A = [];

    for (let i = 0; i < n; i++) {

        const row = [];

        for (let j = 0; j <= n; j++) {

            const input =
                document.getElementById(`m-${i}-${j}`);

            if (input.value.trim() === "") {

                throw new Error(
                    `Baris ${i + 1}, kolom ${j + 1} belum diisi.`
                );
            }

            const value = Number(input.value);

            if (!Number.isFinite(value)) {

                throw new Error(
                    "Input harus berupa angka yang valid."
                );
            }

            row.push(value);
        }

        A.push(row);
    }

    return A;
}


// =====================================
// PERHITUNGAN GAUSS-JORDAN
// =====================================

function hitungGaussJordan() {

    const hasil =
        document.getElementById("hasil");

    const hasilAkhir =
        document.getElementById("hasil-akhir");

    const langkah =
        document.getElementById("langkah");

    hasil.hidden = false;

    hasilAkhir.innerHTML = "";
    langkah.innerHTML = "";

    try {

        const A = ambilMatriks();

        const n = A.length;

        const EPS = 1e-10;

        let nomorLangkah = 1;

        const operasi = [];

        // MENAMPILKAN MATRIKS AWAL

        operasi.push(`
            <div class="step">

                <b>Matriks Awal</b>

                ${tampilMatriks(A)}

            </div>
        `);

        let pivotRow = 0;

        const pivotColumns = [];


        // PROSES ELIMINASI

        for (let col = 0; col < n; col++) {

            // MENCARI PIVOT TERBESAR

            let bestRow = pivotRow;

            for (
                let r = pivotRow + 1;
                r < n;
                r++
            ) {

                if (
                    Math.abs(A[r][col]) >
                    Math.abs(A[bestRow][col])
                ) {

                    bestRow = r;
                }
            }


            // JIKA PIVOT NOL, LEWATI KOLOM

            if (
                pivotRow >= n ||
                Math.abs(A[bestRow][col]) < EPS
            ) {

                continue;
            }


            // MENUKAR BARIS

            if (bestRow !== pivotRow) {

                [A[bestRow], A[pivotRow]] =
                [A[pivotRow], A[bestRow]];

                operasi.push(`
                    <div class="step">

                        <b>Langkah ${nomorLangkah++}: Menukar Baris</b>

                        <p>
                            Baris ${bestRow + 1}
                            ditukar dengan baris ${pivotRow + 1}.
                        </p>

                        ${tampilMatriks(A)}

                    </div>
                `);
            }


            // MEMBUAT PIVOT MENJADI 1

            const pivot = A[pivotRow][col];

            for (let j = 0; j <= n; j++) {

                A[pivotRow][j] /= pivot;
            }

            operasi.push(`
                <div class="step">

                    <b>
                        Langkah ${nomorLangkah++}:
                        Membuat Pivot Menjadi 1
                    </b>

                    <p>
                        Baris ${pivotRow + 1}
                        dibagi ${formatAngka(pivot)}.
                    </p>

                    ${tampilMatriks(A)}

                </div>
            `);


            // MENGHILANGKAN ANGKA DI ATAS DAN DI BAWAH PIVOT

            for (let r = 0; r < n; r++) {

                if (r === pivotRow) {
                    continue;
                }

                const faktor = A[r][col];

                if (Math.abs(faktor) < EPS) {
                    continue;
                }

                for (let j = 0; j <= n; j++) {

                    A[r][j] -=
                        faktor * A[pivotRow][j];
                }

                operasi.push(`
                    <div class="step">

                        <b>
                            Langkah ${nomorLangkah++}:
                            Eliminasi Baris
                        </b>

                        <p>
                            Baris ${r + 1} dikurangi
                            ${formatAngka(faktor)} kali
                            baris ${pivotRow + 1}.
                        </p>

                        ${tampilMatriks(A)}

                    </div>
                `);
            }

            pivotColumns.push(col);

            pivotRow++;
        }


        // MEMBERSIHKAN ANGKA KECIL

        for (let i = 0; i < n; i++) {

            for (let j = 0; j <= n; j++) {

                if (Math.abs(A[i][j]) < EPS) {

                    A[i][j] = 0;
                }
            }
        }


        // MEMERIKSA KONSISTENSI

        const tidakAdaSolusi = A.some(row => {

            const semuaNol = row
                .slice(0, n)
                .every(v => Math.abs(v) < EPS);

            return (
                semuaNol &&
                Math.abs(row[n]) >= EPS
            );
        });


        let output = "";


        // =====================================
        // KASUS 1: TIDAK ADA SOLUSI
        // =====================================

        if (tidakAdaSolusi) {

            output = `
                <div class="solusi">

                    <h3>Tidak Memiliki Solusi</h3>

                    <p>
                        Terdapat baris yang menghasilkan
                        persamaan tidak konsisten.
                    </p>

                </div>
            `;
        }


        // =====================================
        // KASUS 2: SOLUSI TUNGGAL
        // =====================================

        else if (pivotColumns.length === n) {

            const x = Array(n).fill(0);

            pivotColumns.forEach((col, row) => {

                x[col] = A[row][n];
            });

            output = `
                <div class="solusi">

                    <h3>Solusi Tunggal</h3>

                    ${x.map((v, i) => `
                        <p>
                            ${NAMA_VARIABEL[i]} =
                            <b>${formatAngka(v)}</b>
                        </p>
                    `).join("")}

                </div>
            `;
        }


        // =====================================
        // KASUS 3: SOLUSI TAK HINGGA
        // =====================================

        else {

            const freeColumns = [];

            for (let j = 0; j < n; j++) {

                if (!pivotColumns.includes(j)) {

                    freeColumns.push(j);
                }
            }

            const persamaan = pivotColumns.map(
                (col, row) => {

                    let expression =
                        `${NAMA_VARIABEL[col]} = ${formatAngka(A[row][n])}`;

                    freeColumns.forEach(freeCol => {

                        const koef = A[row][freeCol];

                        if (Math.abs(koef) > EPS) {

                            const tanda =
                                koef > 0 ? " - " : " + ";

                            expression +=
                                tanda +
                                `${formatAngka(Math.abs(koef))}${NAMA_VARIABEL[freeCol]}`;
                        }
                    });

                    return `<p>${expression}</p>`;
                }
            );

            output = `
                <div class="solusi">

                    <h3>Solusi Tak Hingga</h3>

                    <p>Variabel bebas:</p>

                    <p>
                        <b>
                            ${freeColumns.map(c =>
                                NAMA_VARIABEL[c]
                            ).join(", ")}
                        </b>
                    </p>

                    ${persamaan.join("")}

                    <p>
                        Variabel bebas dapat dipilih
                        dengan nilai sembarang.
                    </p>

                </div>
            `;
        }


        // =====================================
        // MENAMPILKAN HASIL AKHIR
        // =====================================

        hasilAkhir.innerHTML = `

            <h3>
                Matriks Eselon Baris Tereduksi (RREF)
            </h3>

            ${tampilMatriks(A)}

            ${output}

        `;


        // MENAMPILKAN LANGKAH PERHITUNGAN

        langkah.innerHTML = operasi.join("");

    }

    catch (error) {

        hasilAkhir.innerHTML = `
            <p class="error">${error.message}</p>
        `;
    }
}


// =====================================
// RESET INPUT DAN HASIL
// =====================================

function resetForm() {

    buatMatriks();

    document.getElementById("hasil").hidden = true;

    document.getElementById("hasil-akhir").innerHTML = "";

    document.getElementById("langkah").innerHTML = "";
}


// =====================================
// MENJALANKAN INPUT SAAT WEBSITE DIBUKA
// =====================================

buatMatriks();
