package com.in.GymManagementSystem.service.impl;

import com.in.GymManagementSystem.dto.AttendanceDTO;
import com.in.GymManagementSystem.entity.Attendance;
import com.in.GymManagementSystem.entity.Member;
import com.in.GymManagementSystem.exception.ResourceNotFoundException;
import com.in.GymManagementSystem.repository.AttendanceRepository;
import com.in.GymManagementSystem.repository.MemberRepository;
import com.in.GymManagementSystem.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
@RequiredArgsConstructor
public class AttendanceServiceImpl implements AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final MemberRepository memberRepository;

    @Override
    public List<AttendanceDTO> getAllAttendance() {
        return attendanceRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<AttendanceDTO> getAllAttendancePaged(Pageable pageable) {
        return attendanceRepository.findAll(pageable).map(this::convertToDTO);
    }

    @Override
    public List<AttendanceDTO> getAttendanceByDate(LocalDate date) {
        return attendanceRepository.findByDate(date).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<AttendanceDTO> getAttendanceByMember(Long memberId) {
        return attendanceRepository.findByMemberId(memberId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    @CacheEvict(value = "dashboard", allEntries = true)
    public AttendanceDTO createAttendance(AttendanceDTO attendanceDTO) {
        Member member = memberRepository.findById(attendanceDTO.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        LocalDate today = LocalDate.now();
        LocalDate attendanceDate = attendanceDTO.getDate() != null ? attendanceDTO.getDate() : today;
        if (!attendanceDate.equals(today)) {
            throw new IllegalArgumentException("Attendance can only be marked for today.");
        }
        if (attendanceRepository.existsByMemberIdAndDate(attendanceDTO.getMemberId(), attendanceDate)) {
            throw new IllegalArgumentException("Attendance for this member and date already exists.");
        }

        Attendance attendance = Attendance.builder()
                .member(member)
                .date(attendanceDate)
                .checkIn(attendanceDTO.getCheckIn() != null ? attendanceDTO.getCheckIn() : LocalTime.now())
                .checkOut(attendanceDTO.getCheckOut())
                .build();

        attendance = attendanceRepository.save(attendance);
        return convertToDTO(attendance);
    }

    @Override
    @Transactional
    public AttendanceDTO checkOut(Long id) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance record not found"));

        if (attendance.getDate() != null && !attendance.getDate().equals(LocalDate.now())) {
            throw new IllegalArgumentException("Attendance checkout is only allowed for today.");
        }
        if (attendance.getCheckOut() != null) {
            throw new IllegalArgumentException("Attendance already checked out.");
        }

        attendance.setCheckOut(LocalTime.now());
        attendance = attendanceRepository.save(attendance);
        return convertToDTO(attendance);
    }

    @Override
    @Transactional
    @CacheEvict(value = "dashboard", allEntries = true)
    public void deleteAttendance(Long id) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance record not found"));
        attendanceRepository.delete(attendance);
    }

    private AttendanceDTO convertToDTO(Attendance attendance) {
        return AttendanceDTO.builder()
                .id(attendance.getId())
                .memberId(attendance.getMember().getId())
                .memberName(attendance.getMember().getName())
                .date(attendance.getDate())
                .checkIn(attendance.getCheckIn())
                .checkOut(attendance.getCheckOut())
                .build();
    }
}
