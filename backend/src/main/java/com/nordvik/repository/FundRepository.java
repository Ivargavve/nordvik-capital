package com.nordvik.repository;

import com.nordvik.entity.Fund;
import com.nordvik.entity.FundType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FundRepository extends JpaRepository<Fund, FundType> {}
