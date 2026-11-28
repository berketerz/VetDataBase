-- ============================================================
-- SORU 4: MS Access CREATE TABLE Komutları (9 Tablo - 3NF)
-- ============================================================

CREATE TABLE Sahip (
    sahip_ID INT PRIMARY KEY,
    ad VARCHAR(50) NOT NULL,
    soyad VARCHAR(50) NOT NULL,
    adres VARCHAR(255)
);

CREATE TABLE Sahip_Telefon (
    sahip_ID INT NOT NULL,
    tel_no VARCHAR(20) NOT NULL,
    CONSTRAINT PK_Sahip_Telefon PRIMARY KEY (sahip_ID, tel_no),
    CONSTRAINT FK_Telefon_Sahip FOREIGN KEY (sahip_ID) REFERENCES Sahip(sahip_ID)
);

CREATE TABLE Hayvan (
    hayvan_ID INT PRIMARY KEY,
    ad VARCHAR(50) NOT NULL,
    tur VARCHAR(50) NOT NULL,
    irk VARCHAR(50),
    cinsiyet VARCHAR(10),
    dogum_tarihi DATETIME,
    sahip_ID INT NOT NULL,
    CONSTRAINT FK_Hayvan_Sahip FOREIGN KEY (sahip_ID) REFERENCES Sahip(sahip_ID)
);

CREATE TABLE Veteriner_Hekim (
    vet_ID INT PRIMARY KEY,
    ad VARCHAR(50) NOT NULL,
    soyad VARCHAR(50) NOT NULL,
    uzmanlik_alani VARCHAR(100),
    tel_no VARCHAR(20)
);

CREATE TABLE Ilac (
    ilac_ID INT PRIMARY KEY,
    ad VARCHAR(100) NOT NULL,
    tur VARCHAR(50),
    fiyat CURRENCY
);

CREATE TABLE Asi (
    asi_ID INT PRIMARY KEY,
    ad VARCHAR(100) NOT NULL,
    gecerlilik_suresi VARCHAR(50)
);

CREATE TABLE Muayene (
    hayvan_ID INT NOT NULL,
    vet_ID INT NOT NULL,
    muayene_tarihi DATETIME NOT NULL,
    tani VARCHAR(255),
    notlar LONGTEXT,
    CONSTRAINT PK_Muayene PRIMARY KEY (hayvan_ID, vet_ID, muayene_tarihi),
    CONSTRAINT FK_Muayene_Hayvan FOREIGN KEY (hayvan_ID) REFERENCES Hayvan(hayvan_ID),
    CONSTRAINT FK_Muayene_Vet FOREIGN KEY (vet_ID) REFERENCES Veteriner_Hekim(vet_ID)
);

CREATE TABLE Asi_Uygulama (
    hayvan_ID INT NOT NULL,
    asi_ID INT NOT NULL,
    asilama_tarihi DATETIME NOT NULL,
    CONSTRAINT PK_Asi_Uygulama PRIMARY KEY (hayvan_ID, asi_ID, asilama_tarihi),
    CONSTRAINT FK_AsiUyg_Hayvan FOREIGN KEY (hayvan_ID) REFERENCES Hayvan(hayvan_ID),
    CONSTRAINT FK_AsiUyg_Asi FOREIGN KEY (asi_ID) REFERENCES Asi(asi_ID)
);

CREATE TABLE Recete (
    hayvan_ID INT NOT NULL,
    vet_ID INT NOT NULL,
    ilac_ID INT NOT NULL,
    recete_tarihi DATETIME NOT NULL,
    doz VARCHAR(50),
    miktar INT,
    CONSTRAINT PK_Recete PRIMARY KEY (hayvan_ID, vet_ID, ilac_ID, recete_tarihi),
    CONSTRAINT FK_Recete_Hayvan FOREIGN KEY (hayvan_ID) REFERENCES Hayvan(hayvan_ID),
    CONSTRAINT FK_Recete_Vet FOREIGN KEY (vet_ID) REFERENCES Veteriner_Hekim(vet_ID),
    CONSTRAINT FK_Recete_Ilac FOREIGN KEY (ilac_ID) REFERENCES Ilac(ilac_ID)
);
